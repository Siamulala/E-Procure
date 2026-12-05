const mongoose = require("mongoose");

const paymentSchema = new mongoose.Schema(
  {
    orderId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Sale",
      required: true,
    },
    sellerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "SellerProfile",
      required: true,
    },
    buyerId: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
    },
    amount: {
      type: Number,
      required: true,
      min: 0,
    },
    currency: {
      type: String,
      default: "KES",
      enum: ["KES", "USD"],
    },
    paymentMethod: {
      type: String,
      enum: ["mpesa", "stripe", "bank_transfer", "cash_on_delivery"],
      required: true,
    },
    paymentStatus: {
      type: String,
      enum: ["pending", "processing", "completed", "failed", "refunded"],
      default: "pending",
    },
    transactionId: {
      type: String,
      unique: true,
      sparse: true,
    },
    mpesaPhoneNumber: String,
    mpesaCheckoutRequestId: String,
    mpesaResultCode: String,
    mpesaResultDesc: String,
    stripePaymentIntentId: String,
    stripeSessionId: String,
    stripeChargeId: String,
    receiptUrl: String,
    failureReason: String,
    refundAmount: {
      type: Number,
      default: 0,
    },
    refundReason: String,
    refundDate: Date,
    metadata: {
      userAgent: String,
      ipAddress: String,
      deviceInfo: String,
    },
    timestamps: {
      initiatedAt: { type: Date, default: Date.now },
      completedAt: Date,
      failedAt: Date,
    },
  },
  { timestamps: true }
);

paymentSchema.index({ orderId: 1 });
paymentSchema.index({ sellerId: 1 });
paymentSchema.index({ buyerId: 1 });
paymentSchema.index({ transactionId: 1 });
paymentSchema.index({ paymentStatus: 1 });
paymentSchema.index({ createdAt: -1 });

module.exports = mongoose.model("Payment", paymentSchema);
