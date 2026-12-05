const express = require("express");
const axios = require("axios");
const crypto = require("crypto");
const router = express.Router();
const Payment = require("../models/Payment");
const Sale = require("../models/Sale");
const Notification = require("../models/Notification");

// M-Pesa Configuration
const MPESA_CONFIG = {
  consumerKey: process.env.MPESA_CONSUMER_KEY || "your_consumer_key",
  consumerSecret: process.env.MPESA_CONSUMER_SECRET || "your_consumer_secret",
  businessShortCode: process.env.MPESA_BUSINESS_SHORT_CODE || "174379",
  passkey: process.env.MPESA_PASSKEY || "bfb279f9aa9bdbcf158e97dd1a503b6015d7f4f4b630b192",
  baseUrl: "https://sandbox.safaricom.co.ke",
  callbackUrl: process.env.MPESA_CALLBACK_URL || "https://your-domain.com/api/payments/mpesa-callback",
};

// Stripe Configuration (loaded from env)
const stripe = require("stripe")(process.env.STRIPE_SECRET_KEY || "sk_test_your_key");

// Get M-Pesa access token
async function getMpesaAccessToken() {
  try {
    const auth = Buffer.from(
      `${MPESA_CONFIG.consumerKey}:${MPESA_CONFIG.consumerSecret}`
    ).toString("base64");

    const response = await axios.get(
      `${MPESA_CONFIG.baseUrl}/oauth/v1/generate?grant_type=client_credentials`,
      {
        headers: {
          Authorization: `Basic ${auth}`,
        },
      }
    );

    return response.data.access_token;
  } catch (error) {
    console.error("M-Pesa token error:", error.message);
    throw new Error("Failed to get M-Pesa access token");
  }
}

// Generate M-Pesa timestamp and password
function getMpesaTimestampAndPassword() {
  const timestamp = new Date()
    .toISOString()
    .replace(/[^0-9]/g, "")
    .slice(0, -3);
  const password = Buffer.from(
    `${MPESA_CONFIG.businessShortCode}${MPESA_CONFIG.passkey}${timestamp}`
  ).toString("base64");

  return { timestamp, password };
}

// 1. INITIATE M-PESA STK PUSH
router.post("/mpesa-stk-push", async (req, res) => {
  try {
    const { amount, phoneNumber, orderId, buyerId } = req.body;

    if (!amount || !phoneNumber || !orderId) {
      return res.status(400).json({ error: "Missing required fields" });
    }

    // Validate phone number format (Kenya)
    const cleanPhone = phoneNumber.replace(/\D/g, "");
    if (!cleanPhone.startsWith("254") || cleanPhone.length !== 12) {
      return res.status(400).json({ error: "Invalid Kenya phone number" });
    }

    const { timestamp, password } = getMpesaTimestampAndPassword();
    const accessToken = await getMpesaAccessToken();

    // Create payment record
    const payment = new Payment({
      orderId,
      buyerId,
      amount,
      currency: "KES",
      paymentMethod: "mpesa",
      paymentStatus: "processing",
      mpesaPhoneNumber: cleanPhone,
    });

    await payment.save();

    // Initiate STK Push
    const response = await axios.post(
      `${MPESA_CONFIG.baseUrl}/mpesa/stkpush/v1/processrequest`,
      {
        BusinessShortCode: MPESA_CONFIG.businessShortCode,
        Password: password,
        Timestamp: timestamp,
        TransactionType: "CustomerPayBillOnline",
        Amount: Math.ceil(amount),
        PartyA: cleanPhone,
        PartyB: MPESA_CONFIG.businessShortCode,
        PhoneNumber: cleanPhone,
        CallBackURL: MPESA_CONFIG.callbackUrl,
        AccountReference: `ORDER-${orderId}`,
        TransactionDesc: `SwiftDrop Order Payment`,
      },
      {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      }
    );

    if (response.data.ResponseCode === "0") {
      payment.mpesaCheckoutRequestId = response.data.CheckoutRequestID;
      await payment.save();

      return res.status(200).json({
        success: true,
        message: "STK Push initiated. Please enter your M-Pesa PIN",
        checkoutRequestId: response.data.CheckoutRequestID,
        paymentId: payment._id,
      });
    } else {
      payment.paymentStatus = "failed";
      payment.mpesaResultDesc = response.data.ResponseDescription;
      await payment.save();

      return res.status(400).json({
        success: false,
        error: response.data.ResponseDescription,
      });
    }
  } catch (error) {
    console.error("M-Pesa STK Push error:", error.message);
    res.status(500).json({ error: "Payment initiation failed" });
  }
});

// 2. QUERY M-PESA TRANSACTION STATUS
router.post("/mpesa-query", async (req, res) => {
  try {
    const { checkoutRequestId } = req.body;

    if (!checkoutRequestId) {
      return res.status(400).json({ error: "Checkout request ID required" });
    }

    const { timestamp, password } = getMpesaTimestampAndPassword();
    const accessToken = await getMpesaAccessToken();

    const response = await axios.post(
      `${MPESA_CONFIG.baseUrl}/mpesa/stkpushquery/v1/query`,
      {
        BusinessShortCode: MPESA_CONFIG.businessShortCode,
        Password: password,
        Timestamp: timestamp,
        CheckoutRequestID: checkoutRequestId,
      },
      {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      }
    );

    // Update payment status based on response
    const payment = await Payment.findOne({
      mpesaCheckoutRequestId: checkoutRequestId,
    });

    if (payment) {
      if (response.data.ResultCode === "0") {
        payment.paymentStatus = "completed";
        payment.transactionId = response.data.MerchantRequestID;
        payment.mpesaResultCode = response.data.ResultCode;
        payment.mpesaResultDesc = response.data.ResultDesc;
      } else {
        payment.paymentStatus = "failed";
        payment.mpesaResultDesc = response.data.ResultDesc;
      }
      await payment.save();
    }

    res.status(200).json({
      success: response.data.ResultCode === "0",
      status: payment?.paymentStatus,
      message: response.data.ResultDesc,
    });
  } catch (error) {
    console.error("M-Pesa Query error:", error.message);
    res.status(500).json({ error: "Query failed" });
  }
});

// 3. M-PESA CALLBACK HANDLER
router.post("/mpesa-callback", async (req, res) => {
  try {
    const callbackData = req.body.Body.stkCallback;

    if (callbackData.ResultCode === 0) {
      const checkoutRequestId = callbackData.CheckoutRequestID;
      const payment = await Payment.findOne({
        mpesaCheckoutRequestId: checkoutRequestId,
      });

      if (payment) {
        payment.paymentStatus = "completed";
        payment.mpesaResultCode = "0";
        payment.transactionId = callbackData.MerchantRequestID;
        payment.timestamps.completedAt = new Date();

        const metadata = callbackData.CallbackMetadata.Item;
        const amountObj = metadata.find((item) => item.Name === "Amount");
        const mpesaRefObj = metadata.find(
          (item) => item.Name === "MpesaReceiptNumber"
        );

        if (amountObj) payment.amount = amountObj.Value;
        if (mpesaRefObj) payment.transactionId = mpesaRefObj.Value;

        await payment.save();

        // Update order status
        const order = await Sale.findByIdAndUpdate(
          payment.orderId,
          { paymentStatus: "completed" },
          { new: true }
        );

        // Create notification
        await Notification.create({
          userId: payment.buyerId,
          userType: "buyer",
          type: "payment_received",
          title: "Payment Confirmed",
          message: `Your payment of KES ${payment.amount} has been received`,
          relatedId: order._id,
          relatedModel: "Sale",
          channels: { inApp: { status: "unread" } },
          metadata: {
            orderId: order._id.toString(),
            amount: payment.amount,
            currency: "KES",
          },
        });
      }
    } else {
      const checkoutRequestId = callbackData.CheckoutRequestID;
      const payment = await Payment.findOne({
        mpesaCheckoutRequestId: checkoutRequestId,
      });

      if (payment) {
        payment.paymentStatus = "failed";
        payment.mpesaResultDesc = callbackData.ResultDesc;
        payment.timestamps.failedAt = new Date();
        await payment.save();
      }
    }

    res.status(200).json({ ResultCode: 0, ResultDesc: "Accepted" });
  } catch (error) {
    console.error("M-Pesa callback error:", error.message);
    res.status(200).json({ ResultCode: 0, ResultDesc: "Accepted" });
  }
});

// 4. STRIPE PAYMENT INTENT
router.post("/stripe-payment-intent", async (req, res) => {
  try {
    const { amount, orderId, buyerId, email, description } = req.body;

    if (!amount || !orderId || !buyerId || !email) {
      return res.status(400).json({ error: "Missing required fields" });
    }

    const paymentIntent = await stripe.paymentIntents.create({
      amount: Math.round(amount * 100), // Convert to cents
      currency: "usd",
      description: description || `Order: ${orderId}`,
      metadata: {
        orderId: orderId,
        buyerId: buyerId,
      },
      receipt_email: email,
    });

    // Create payment record
    const payment = new Payment({
      orderId,
      buyerId,
      amount,
      currency: "USD",
      paymentMethod: "stripe",
      paymentStatus: "processing",
      stripePaymentIntentId: paymentIntent.id,
    });

    await payment.save();

    res.status(200).json({
      success: true,
      clientSecret: paymentIntent.client_secret,
      paymentId: payment._id,
      amount: amount,
    });
  } catch (error) {
    console.error("Stripe intent error:", error.message);
    res.status(500).json({ error: "Payment intent creation failed" });
  }
});

// 5. CONFIRM STRIPE PAYMENT
router.post("/stripe-confirm-payment", async (req, res) => {
  try {
    const { paymentIntentId } = req.body;

    if (!paymentIntentId) {
      return res.status(400).json({ error: "Payment intent ID required" });
    }

    const paymentIntent = await stripe.paymentIntents.retrieve(paymentIntentId);

    const payment = await Payment.findOne({
      stripePaymentIntentId: paymentIntentId,
    });

    if (payment) {
      if (paymentIntent.status === "succeeded") {
        payment.paymentStatus = "completed";
        payment.stripeChargeId = paymentIntent.latest_charge;
        payment.timestamps.completedAt = new Date();

        await payment.save();

        // Update order
        await Sale.findByIdAndUpdate(payment.orderId, {
          paymentStatus: "completed",
        });

        // Create notification
        await Notification.create({
          userId: payment.buyerId,
          userType: "buyer",
          type: "payment_received",
          title: "Payment Confirmed",
          message: `Your payment of USD ${payment.amount} has been received`,
          relatedId: payment.orderId,
          relatedModel: "Sale",
          channels: { inApp: { status: "unread" } },
        });
      } else {
        payment.paymentStatus = "failed";
        payment.timestamps.failedAt = new Date();
        await payment.save();
      }
    }

    res.status(200).json({
      success: paymentIntent.status === "succeeded",
      status: payment?.paymentStatus,
      message:
        paymentIntent.status === "succeeded"
          ? "Payment completed"
          : "Payment failed",
    });
  } catch (error) {
    console.error("Stripe confirmation error:", error.message);
    res.status(500).json({ error: "Payment confirmation failed" });
  }
});

// 6. GET PAYMENT HISTORY
router.get("/history/:buyerId", async (req, res) => {
  try {
    const payments = await Payment.find({ buyerId: req.params.buyerId })
      .sort({ createdAt: -1 })
      .limit(50);

    res.status(200).json({ success: true, payments });
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch payment history" });
  }
});

// 7. PROCESS REFUND
router.post("/refund", async (req, res) => {
  try {
    const { paymentId, reason } = req.body;

    const payment = await Payment.findById(paymentId);
    if (!payment) {
      return res.status(404).json({ error: "Payment not found" });
    }

    if (payment.paymentStatus !== "completed") {
      return res.status(400).json({ error: "Cannot refund non-completed payment" });
    }

    if (payment.paymentMethod === "stripe") {
      const refund = await stripe.refunds.create({
        charge: payment.stripeChargeId,
        reason: reason || "requested_by_customer",
      });

      payment.paymentStatus = "refunded";
      payment.refundAmount = payment.amount;
      payment.refundReason = reason;
      payment.refundDate = new Date();
      await payment.save();

      return res.status(200).json({
        success: true,
        message: "Refund processed",
        refundId: refund.id,
      });
    } else if (payment.paymentMethod === "mpesa") {
      // M-Pesa refund would need to be initiated via dashboard
      payment.paymentStatus = "refunded";
      payment.refundAmount = payment.amount;
      payment.refundReason = reason;
      payment.refundDate = new Date();
      await payment.save();

      return res.status(200).json({
        success: true,
        message: "Refund initiated. Manual verification required for M-Pesa",
      });
    }
  } catch (error) {
    console.error("Refund error:", error.message);
    res.status(500).json({ error: "Refund processing failed" });
  }
});

module.exports = router;
