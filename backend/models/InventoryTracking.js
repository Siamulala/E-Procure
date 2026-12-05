const mongoose = require("mongoose");

const inventoryHistorySchema = new mongoose.Schema(
  {
    productId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Product",
      required: true,
    },
    sellerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "SellerProfile",
      required: true,
    },
    previousStock: {
      type: Number,
      required: true,
    },
    newStock: {
      type: Number,
      required: true,
    },
    quantityChanged: {
      type: Number,
      required: true,
    },
    reason: {
      type: String,
      enum: [
        "sale",
        "return",
        "adjustment",
        "restock",
        "damage",
        "loss",
        "transfer",
      ],
      required: true,
    },
    relatedOrderId: mongoose.Schema.Types.ObjectId,
    notes: String,
    lowStockAlert: {
      type: Boolean,
      default: false,
    },
    reorderPoint: Number,
    reorderQuantity: Number,
  },
  { timestamps: true }
);

inventoryHistorySchema.index({ productId: 1, createdAt: -1 });
inventoryHistorySchema.index({ sellerId: 1 });
inventoryHistorySchema.index({ reason: 1 });

const inventoryAlertSchema = new mongoose.Schema(
  {
    productId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Product",
      required: true,
    },
    sellerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "SellerProfile",
      required: true,
    },
    alertType: {
      type: String,
      enum: ["low_stock", "out_of_stock", "overstock"],
      required: true,
    },
    currentStock: Number,
    threshold: Number,
    notificationSent: {
      type: Boolean,
      default: false,
    },
    acknowledged: {
      type: Boolean,
      default: false,
    },
    acknowledgedAt: Date,
    acknowledgedBy: mongoose.Schema.Types.ObjectId,
  },
  { timestamps: true }
);

inventoryAlertSchema.index({ sellerId: 1, alertType: 1 });
inventoryAlertSchema.index({ acknowledged: 1 });

module.exports = {
  InventoryHistory: mongoose.model("InventoryHistory", inventoryHistorySchema),
  InventoryAlert: mongoose.model("InventoryAlert", inventoryAlertSchema),
};
