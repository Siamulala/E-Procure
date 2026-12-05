const mongoose = require("mongoose");

const SellerProfileSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, unique: true },
  storeName: { type: String, required: true },
  storeDescription: String,
  storeEmail: String,
  storePhone: String,
  businessType: {
    type: String,
    enum: ["individual", "business", "wholesale"],
    default: "individual",
  },
  logo: String,
  storeBanner: String,
  businessLicense: String,
  taxID: String,
  bankAccount: {
    accountHolder: String,
    accountNumber: String,
    bankName: String,
    swiftCode: String,
  },
  address: {
    street: String,
    city: String,
    state: String,
    postalCode: String,
    country: String,
  },
  socialLinks: {
    facebook: String,
    twitter: String,
    instagram: String,
    tiktok: String,
  },
  verificationStatus: {
    type: String,
    enum: ["pending", "verified", "rejected"],
    default: "pending",
  },
  rating: { type: Number, default: 0, min: 0, max: 5 },
  reviews: { type: Number, default: 0 },
  totalSales: { type: Number, default: 0 },
  responseTime: { type: Number, default: 0 },
  returnRate: { type: Number, default: 0 },
  totalProducts: { type: Number, default: 0 },
  currency: { type: String, default: "KES" },
  isActive: { type: Boolean, default: true },
  policies: {
    returnsPolicy: String,
    shippingPolicy: String,
    refundPolicy: String,
  },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model("SellerProfile", SellerProfileSchema);
