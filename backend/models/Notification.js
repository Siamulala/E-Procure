const mongoose = require("mongoose");

const notificationSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
    },
    userType: {
      type: String,
      enum: ["seller", "buyer", "admin"],
      required: true,
    },
    type: {
      type: String,
      enum: [
        "order_confirmed",
        "order_shipped",
        "order_delivered",
        "payment_received",
        "payment_failed",
        "refund_processed",
        "product_review",
        "inventory_low",
        "seller_verified",
        "seller_rejected",
      ],
      required: true,
    },
    title: {
      type: String,
      required: true,
    },
    message: {
      type: String,
      required: true,
    },
    relatedId: mongoose.Schema.Types.ObjectId,
    relatedModel: String,
    channels: {
      email: {
        status: { type: String, enum: ["pending", "sent", "failed"], default: "pending" },
        sentAt: Date,
        bounced: Boolean,
      },
      sms: {
        status: { type: String, enum: ["pending", "sent", "failed"], default: "pending" },
        sentAt: Date,
        deliveryStatus: String,
      },
      push: {
        status: { type: String, enum: ["pending", "sent", "failed"], default: "pending" },
        sentAt: Date,
      },
      inApp: {
        status: { type: String, enum: ["unread", "read"], default: "unread" },
        readAt: Date,
      },
    },
    isRead: {
      type: Boolean,
      default: false,
    },
    readAt: Date,
    priority: {
      type: String,
      enum: ["low", "medium", "high", "urgent"],
      default: "medium",
    },
    metadata: {
      orderId: String,
      sellerId: String,
      buyerId: String,
      amount: Number,
      currency: String,
    },
  },
  { timestamps: true }
);

notificationSchema.index({ userId: 1, createdAt: -1 });
notificationSchema.index({ userType: 1 });
notificationSchema.index({ type: 1 });
notificationSchema.index({ isRead: 1 });

module.exports = mongoose.model("Notification", notificationSchema);
