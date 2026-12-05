const express = require("express");
const nodemailer = require("nodemailer");
const twilio = require("twilio");
const router = express.Router();
const Notification = require("../models/Notification");
const Sale = require("../models/Sale");
const SellerProfile = require("../models/SellerProfile");

// Email Configuration
const emailTransporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_USER || "your-email@gmail.com",
    pass: process.env.EMAIL_PASSWORD || "your-app-password",
  },
});

// Twilio Configuration for SMS
let twilioClient;
try {
  if (process.env.TWILIO_ACCOUNT_SID && process.env.TWILIO_ACCOUNT_SID.startsWith('AC')) {
    twilioClient = twilio(
      process.env.TWILIO_ACCOUNT_SID,
      process.env.TWILIO_AUTH_TOKEN
    );
  } else {
    console.warn('⚠️  Twilio not configured - SMS notifications will be skipped');
  }
} catch (error) {
  console.warn('⚠️  Twilio initialization failed:', error.message);
}
const TWILIO_PHONE = process.env.TWILIO_PHONE_NUMBER || "+1234567890";

// Email Templates
const emailTemplates = {
  orderConfirmed: (order) => ({
    subject: `Order Confirmed - #${order._id}`,
    html: `
      <h2>Order Confirmed!</h2>
      <p>Thank you for your order.</p>
      <p><strong>Order ID:</strong> ${order._id}</p>
      <p><strong>Total Amount:</strong> KES ${order.totalAmount.toLocaleString()}</p>
      <p><strong>Status:</strong> ${order.status}</p>
      <p>You will receive a notification when your order is shipped.</p>
      <br>
      <p>Thank you for shopping with SwiftDrop!</p>
    `,
  }),

  orderShipped: (order, trackingNumber) => ({
    subject: `Your Order is On Its Way - #${order._id}`,
    html: `
      <h2>Order Shipped!</h2>
      <p>Your order has been shipped and is on its way to you.</p>
      <p><strong>Order ID:</strong> ${order._id}</p>
      <p><strong>Tracking Number:</strong> ${trackingNumber || "N/A"}</p>
      <p><strong>Estimated Delivery:</strong> 3-5 business days</p>
      <p>Track your order status anytime in your dashboard.</p>
      <br>
      <p>Thank you for shopping with SwiftDrop!</p>
    `,
  }),

  orderDelivered: (order) => ({
    subject: `Order Delivered - #${order._id}`,
    html: `
      <h2>Order Delivered!</h2>
      <p>Your order has been successfully delivered.</p>
      <p><strong>Order ID:</strong> ${order._id}</p>
      <p><strong>Total Amount:</strong> KES ${order.totalAmount.toLocaleString()}</p>
      <p>We hope you're happy with your purchase. Please consider leaving a review!</p>
      <br>
      <p>Thank you for shopping with SwiftDrop!</p>
    `,
  }),

  paymentReceived: (amount, orderId) => ({
    subject: `Payment Received - Order #${orderId}`,
    html: `
      <h2>Payment Received!</h2>
      <p>Your payment has been successfully received.</p>
      <p><strong>Amount:</strong> KES ${amount.toLocaleString()}</p>
      <p><strong>Order ID:</strong> ${orderId}</p>
      <p>Your order will be processed shortly.</p>
      <br>
      <p>Thank you for shopping with SwiftDrop!</p>
    `,
  }),

  paymentFailed: (orderId, reason) => ({
    subject: `Payment Failed - Order #${orderId}`,
    html: `
      <h2>Payment Failed</h2>
      <p>Your payment could not be processed.</p>
      <p><strong>Order ID:</strong> ${orderId}</p>
      <p><strong>Reason:</strong> ${reason || "Please try again"}</p>
      <p>Please try again or contact our support team for assistance.</p>
      <br>
      <p>Thank you for shopping with SwiftDrop!</p>
    `,
  }),

  productReview: (productName, reviewerName) => ({
    subject: `New Review for ${productName}`,
    html: `
      <h2>New Product Review</h2>
      <p>Your product "${productName}" has received a new review from ${reviewerName}.</p>
      <p>Log in to your dashboard to view and respond to this review.</p>
      <br>
      <p>Respond to reviews to build trust with your customers!</p>
    `,
  }),

  inventoryLow: (productName, currentStock) => ({
    subject: `Low Stock Alert - ${productName}`,
    html: `
      <h2>Low Stock Alert</h2>
      <p>Your product "${productName}" is running low on stock.</p>
      <p><strong>Current Stock:</strong> ${currentStock} units</p>
      <p>Please reorder soon to avoid stockouts.</p>
      <br>
      <p>Manage your inventory from your dashboard.</p>
    `,
  }),

  sellerVerified: (storeName) => ({
    subject: `🎉 Congratulations! Your Store is Verified`,
    html: `
      <h2>Welcome to SwiftDrop Verified Sellers!</h2>
      <p>Congratulations! Your store "${storeName}" has been verified and is now live.</p>
      <p>You can now:</p>
      <ul>
        <li>Add unlimited products</li>
        <li>Accept payments via M-Pesa and Stripe</li>
        <li>Track orders and manage inventory</li>
        <li>Build customer relationships through reviews</li>
      </ul>
      <p>Thank you for joining the SwiftDrop marketplace!</p>
    `,
  }),

  sellerRejected: (storeName, reason) => ({
    subject: `Verification Status - ${storeName}`,
    html: `
      <h2>Store Verification Status</h2>
      <p>Thank you for submitting your store for verification.</p>
      <p><strong>Store:</strong> ${storeName}</p>
      <p><strong>Status:</strong> Verification Not Approved</p>
      <p><strong>Reason:</strong> ${reason || "Please contact support"}</p>
      <p>You can reapply after addressing the noted concerns.</p>
      <br>
      <p>Contact our support team at support@swiftdrop.com for more details.</p>
    `,
  }),
};

// 1. CREATE AND SEND NOTIFICATION
router.post("/send", async (req, res) => {
  try {
    const {
      userId,
      userType,
      type,
      title,
      message,
      channels = {},
      metadata = {},
      email,
      phoneNumber,
    } = req.body;

    if (!userId || !userType || !type || !title || !message) {
      return res.status(400).json({ error: "Missing required fields" });
    }

    // Create notification record
    const notification = new Notification({
      userId,
      userType,
      type,
      title,
      message,
      channels: {
        email: { status: channels.email ? "pending" : "skipped" },
        sms: { status: channels.sms ? "pending" : "skipped" },
        push: { status: channels.push ? "pending" : "skipped" },
        inApp: { status: "unread" },
      },
      metadata,
    });

    // Send Email
    if (channels.email && email) {
      try {
        const template = emailTemplates[type];
        const emailContent = template ? template(metadata) : { html: message };

        await emailTransporter.sendMail({
          from: process.env.EMAIL_USER || "noreply@swiftdrop.com",
          to: email,
          subject: emailContent.subject || title,
          html: emailContent.html || message,
        });

        notification.channels.email.status = "sent";
        notification.channels.email.sentAt = new Date();
      } catch (emailError) {
        console.error("Email send error:", emailError.message);
        notification.channels.email.status = "failed";
      }
    }

    // Send SMS
    if (channels.sms && phoneNumber) {
      try {
        if (twilioClient) {
          await twilioClient.messages.create({
            body: `SwiftDrop: ${message}`,
            from: TWILIO_PHONE,
            to: phoneNumber,
          });

          notification.channels.sms.status = "sent";
          notification.channels.sms.sentAt = new Date();
        } else {
          console.warn('SMS skipped: Twilio not configured');
          notification.channels.sms.status = "skipped";
        }
      } catch (smsError) {
        console.error("SMS send error:", smsError.message);
        notification.channels.sms.status = "failed";
      }
    }

    await notification.save();

    res.status(200).json({
      success: true,
      message: "Notification sent",
      notificationId: notification._id,
    });
  } catch (error) {
    console.error("Send notification error:", error.message);
    res.status(500).json({ error: "Failed to send notification" });
  }
});

// 2. ORDER CONFIRMATION EMAIL
router.post("/order-confirmed", async (req, res) => {
  try {
    const { orderId, buyerEmail, buyerId, buyerPhone } = req.body;

    const order = await Sale.findById(orderId).populate("seller");

    if (!order) {
      return res.status(404).json({ error: "Order not found" });
    }

    const template = emailTemplates.orderConfirmed(order);

    // Send email
    if (buyerEmail) {
      await emailTransporter.sendMail({
        from: process.env.EMAIL_USER || "noreply@swiftdrop.com",
        to: buyerEmail,
        subject: template.subject,
        html: template.html,
      });
    }

    // Send SMS
    if (buyerPhone) {
      if (twilioClient) {
        await twilioClient.messages.create({
          body: `Your SwiftDrop order #${orderId} has been confirmed. Total: KES ${order.totalAmount.toLocaleString()}`,
          from: TWILIO_PHONE,
          to: buyerPhone,
        });
      }
    }

    // Create notification
    const notification = new Notification({
      userId: buyerId,
      userType: "buyer",
      type: "order_confirmed",
      title: "Order Confirmed",
      message: `Your order #${orderId} has been confirmed`,
      relatedId: orderId,
      relatedModel: "Sale",
      channels: { inApp: { status: "unread" } },
      metadata: {
        orderId: orderId.toString(),
        amount: order.totalAmount,
        currency: "KES",
      },
    });

    await notification.save();

    res
      .status(200)
      .json({ success: true, message: "Order confirmation sent" });
  } catch (error) {
    console.error("Order confirmation error:", error.message);
    res.status(500).json({ error: "Failed to send order confirmation" });
  }
});

// 3. SHIPMENT NOTIFICATION
router.post("/order-shipped", async (req, res) => {
  try {
    const {
      orderId,
      trackingNumber,
      buyerEmail,
      buyerId,
      buyerPhone,
    } = req.body;

    const order = await Sale.findById(orderId);

    if (!order) {
      return res.status(404).json({ error: "Order not found" });
    }

    const template = emailTemplates.orderShipped(order, trackingNumber);

    // Send email
    if (buyerEmail) {
      await emailTransporter.sendMail({
        from: process.env.EMAIL_USER || "noreply@swiftdrop.com",
        to: buyerEmail,
        subject: template.subject,
        html: template.html,
      });
    }

    // Send SMS
    if (buyerPhone) {
      if (twilioClient) {
        await twilioClient.messages.create({
          body: `Your SwiftDrop order #${orderId} has been shipped. Tracking: ${trackingNumber || "Available in dashboard"}`,
          from: TWILIO_PHONE,
          to: buyerPhone,
        });
      }
    }

    // Create notification
    const notification = new Notification({
      userId: buyerId,
      userType: "buyer",
      type: "order_shipped",
      title: "Order Shipped",
      message: `Your order #${orderId} has been shipped`,
      relatedId: orderId,
      relatedModel: "Sale",
      channels: { inApp: { status: "unread" } },
      metadata: {
        orderId: orderId.toString(),
        trackingNumber: trackingNumber || "N/A",
      },
    });

    await notification.save();

    res.status(200).json({ success: true, message: "Shipment notification sent" });
  } catch (error) {
    console.error("Shipment notification error:", error.message);
    res.status(500).json({ error: "Failed to send shipment notification" });
  }
});

// 4. GET NOTIFICATIONS FOR USER
router.get("/:userId", async (req, res) => {
  try {
    const { unreadOnly = false } = req.query;

    const query = { userId: req.params.userId };
    if (unreadOnly === "true") query.isRead = false;

    const notifications = await Notification.find(query)
      .sort({ createdAt: -1 })
      .limit(50);

    res.status(200).json({ success: true, notifications });
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch notifications" });
  }
});

// 5. MARK AS READ
router.put("/:notificationId/read", async (req, res) => {
  try {
    const notification = await Notification.findByIdAndUpdate(
      req.params.notificationId,
      { isRead: true, readAt: new Date() },
      { new: true }
    );

    if (!notification) {
      return res.status(404).json({ error: "Notification not found" });
    }

    res.status(200).json({ success: true, notification });
  } catch (error) {
    res.status(500).json({ error: "Failed to update notification" });
  }
});

// 6. DELETE NOTIFICATION
router.delete("/:notificationId", async (req, res) => {
  try {
    await Notification.findByIdAndDelete(req.params.notificationId);
    res.status(200).json({ success: true, message: "Notification deleted" });
  } catch (error) {
    res.status(500).json({ error: "Failed to delete notification" });
  }
});

module.exports = router;
