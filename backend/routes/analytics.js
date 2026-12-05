const express = require("express");
const mongoose = require("mongoose");
const router = express.Router();
const Sale = require("../models/Sale");
const Product = require("../models/Product");
const Review = require("../models/Review");
const Payment = require("../models/Payment");
const SellerProfile = require("../models/SellerProfile");
const { InventoryHistory } = require("../models/InventoryTracking");

// 1. SELLER DASHBOARD ANALYTICS
router.get("/seller/:sellerId/dashboard", async (req, res) => {
  try {
    const { period = "month" } = req.query; // day, week, month, year, all

    // Calculate date range
    const now = new Date();
    let startDate = new Date();

    switch (period) {
      case "day":
        startDate.setDate(now.getDate() - 1);
        break;
      case "week":
        startDate.setDate(now.getDate() - 7);
        break;
      case "month":
        startDate.setMonth(now.getMonth() - 1);
        break;
      case "year":
        startDate.setFullYear(now.getFullYear() - 1);
        break;
      case "all":
        startDate = new Date("2000-01-01");
        break;
    }

    const sellerId = mongoose.Types.ObjectId(req.params.sellerId);

    // Key metrics
    const [
      totalRevenue,
      totalOrders,
      totalProducts,
      averageOrderValue,
      sellerRating,
      pendingOrders,
      completedOrders,
    ] = await Promise.all([
      // Total Revenue
      Sale.aggregate([
        {
          $match: {
            seller: sellerId,
            paymentStatus: "completed",
            createdAt: { $gte: startDate },
          },
        },
        { $group: { _id: null, total: { $sum: "$totalAmount" } } },
      ]),

      // Total Orders
      Sale.countDocuments({
        seller: sellerId,
        createdAt: { $gte: startDate },
      }),

      // Total Products
      Product.countDocuments({ seller: sellerId }),

      // Average Order Value
      Sale.aggregate([
        {
          $match: {
            seller: sellerId,
            paymentStatus: "completed",
            createdAt: { $gte: startDate },
          },
        },
        { $group: { _id: null, avg: { $avg: "$totalAmount" } } },
      ]),

      // Seller Rating
      Review.aggregate([
        { $match: { sellerId } },
        { $group: { _id: null, avgRating: { $avg: "$rating" } } },
      ]),

      // Pending Orders
      Sale.countDocuments({
        seller: sellerId,
        status: { $in: ["pending", "confirmed"] },
      }),

      // Completed Orders
      Sale.countDocuments({
        seller: sellerId,
        status: { $in: ["delivered", "returned"] },
      }),
    ]);

    res.status(200).json({
      success: true,
      metrics: {
        totalRevenue: totalRevenue[0]?.total || 0,
        totalOrders: totalOrders || 0,
        totalProducts: totalProducts || 0,
        averageOrderValue: averageOrderValue[0]?.avg || 0,
        sellerRating: parseFloat((sellerRating[0]?.avgRating || 0).toFixed(1)),
        pendingOrders: pendingOrders || 0,
        completedOrders: completedOrders || 0,
      },
      period,
    });
  } catch (error) {
    console.error("Dashboard analytics error:", error.message);
    res.status(500).json({ error: "Failed to fetch analytics" });
  }
});

// 2. SALES TREND CHART DATA
router.get("/seller/:sellerId/sales-trend", async (req, res) => {
  try {
    const { period = "month" } = req.query;
    const sellerId = mongoose.Types.ObjectId(req.params.sellerId);

    let groupBy = "$dayOfMonth";
    let dateFormat = "%Y-%m-%d";

    if (period === "week") {
      groupBy = "$dayOfWeek";
    } else if (period === "year") {
      groupBy = "$month";
    }

    const salesData = await Sale.aggregate([
      {
        $match: {
          seller: sellerId,
          paymentStatus: "completed",
        },
      },
      {
        $group: {
          _id: {
            $dateToString: { format: dateFormat, date: "$createdAt" },
          },
          totalSales: { $sum: "$totalAmount" },
          orderCount: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
      { $limit: 30 },
    ]);

    res.status(200).json({
      success: true,
      data: salesData,
      period,
    });
  } catch (error) {
    console.error("Sales trend error:", error.message);
    res.status(500).json({ error: "Failed to fetch sales trend" });
  }
});

// 3. TOP PERFORMING PRODUCTS
router.get("/seller/:sellerId/top-products", async (req, res) => {
  try {
    const { limit = 10 } = req.query;
    const sellerId = mongoose.Types.ObjectId(req.params.sellerId);

    const topProducts = await Sale.aggregate([
      { $match: { seller: sellerId } },
      { $unwind: "$products" },
      {
        $group: {
          _id: "$products.productId",
          totalSold: { $sum: "$products.quantity" },
          totalRevenue: { $sum: { $multiply: ["$products.quantity", "$products.price"] } },
          orderCount: { $sum: 1 },
        },
      },
      { $sort: { totalRevenue: -1 } },
      { $limit: parseInt(limit) },
      {
        $lookup: {
          from: "products",
          localField: "_id",
          foreignField: "_id",
          as: "productDetails",
        },
      },
    ]);

    res.status(200).json({
      success: true,
      products: topProducts,
    });
  } catch (error) {
    console.error("Top products error:", error.message);
    res.status(500).json({ error: "Failed to fetch top products" });
  }
});

// 4. REVENUE BY CATEGORY
router.get("/seller/:sellerId/revenue-by-category", async (req, res) => {
  try {
    const sellerId = mongoose.Types.ObjectId(req.params.sellerId);

    const revenueByCategory = await Sale.aggregate([
      { $match: { seller: sellerId, paymentStatus: "completed" } },
      { $unwind: "$products" },
      {
        $lookup: {
          from: "products",
          localField: "products.productId",
          foreignField: "_id",
          as: "product",
        },
      },
      { $unwind: "$product" },
      {
        $group: {
          _id: "$product.category",
          totalRevenue: { $sum: { $multiply: ["$products.quantity", "$products.price"] } },
          totalSold: { $sum: "$products.quantity" },
        },
      },
      { $sort: { totalRevenue: -1 } },
    ]);

    res.status(200).json({
      success: true,
      data: revenueByCategory,
    });
  } catch (error) {
    console.error("Revenue by category error:", error.message);
    res.status(500).json({ error: "Failed to fetch category revenue" });
  }
});

// 5. ORDER STATUS DISTRIBUTION
router.get("/seller/:sellerId/order-status", async (req, res) => {
  try {
    const sellerId = mongoose.Types.ObjectId(req.params.sellerId);

    const statusDistribution = await Sale.aggregate([
      { $match: { seller: sellerId } },
      {
        $group: {
          _id: "$status",
          count: { $sum: 1 },
        },
      },
    ]);

    // Format response
    const statusMap = {
      pending: 0,
      confirmed: 0,
      shipped: 0,
      delivered: 0,
      returned: 0,
      cancelled: 0,
    };

    statusDistribution.forEach((item) => {
      statusMap[item._id] = item.count;
    });

    res.status(200).json({
      success: true,
      distribution: statusMap,
    });
  } catch (error) {
    console.error("Order status error:", error.message);
    res.status(500).json({ error: "Failed to fetch order status" });
  }
});

// 6. CUSTOMER ACQUISITION
router.get("/seller/:sellerId/customers", async (req, res) => {
  try {
    const sellerId = mongoose.Types.ObjectId(req.params.sellerId);

    const customerStats = await Sale.aggregate([
      { $match: { seller: sellerId } },
      {
        $group: {
          _id: "$buyer",
          orderCount: { $sum: 1 },
          totalSpent: { $sum: "$totalAmount" },
          lastOrder: { $max: "$createdAt" },
        },
      },
      { $sort: { totalSpent: -1 } },
      { $limit: 50 },
    ]);

    // Categorize customers
    const newCustomers = customerStats.filter((c) => c.orderCount === 1).length;
    const repeatCustomers = customerStats.filter((c) => c.orderCount > 1).length;
    const totalCustomers = customerStats.length;

    res.status(200).json({
      success: true,
      customers: customerStats,
      summary: {
        total: totalCustomers,
        new: newCustomers,
        repeat: repeatCustomers,
        averageOrdersPerCustomer: (
          customerStats.reduce((sum, c) => sum + c.orderCount, 0) / totalCustomers
        ).toFixed(2),
      },
    });
  } catch (error) {
    console.error("Customer stats error:", error.message);
    res.status(500).json({ error: "Failed to fetch customer statistics" });
  }
});

// 7. INVENTORY ANALYTICS
router.get("/seller/:sellerId/inventory", async (req, res) => {
  try {
    const sellerId = mongoose.Types.ObjectId(req.params.sellerId);

    const inventory = await Product.aggregate([
      { $match: { seller: sellerId } },
      {
        $group: {
          _id: null,
          totalProducts: { $sum: 1 },
          totalStock: { $sum: "$stock" },
          lowStockItems: {
            $sum: { $cond: [{ $lt: ["$stock", 10] }, 1, 0] },
          },
          outOfStock: { $sum: { $cond: [{ $eq: ["$stock", 0] }, 1, 0] } },
          averageStock: { $avg: "$stock" },
        },
      },
    ]);

    // Get inventory history
    const history = await InventoryHistory.find({ sellerId })
      .sort({ createdAt: -1 })
      .limit(20);

    res.status(200).json({
      success: true,
      summary: inventory[0] || {},
      recentChanges: history,
    });
  } catch (error) {
    console.error("Inventory analytics error:", error.message);
    res.status(500).json({ error: "Failed to fetch inventory analytics" });
  }
});

// 8. PAYMENT ANALYTICS
router.get("/seller/:sellerId/payments", async (req, res) => {
  try {
    const sellerId = mongoose.Types.ObjectId(req.params.sellerId);

    const paymentStats = await Payment.aggregate([
      { $match: { sellerId } },
      {
        $group: {
          _id: "$paymentMethod",
          count: { $sum: 1 },
          totalAmount: { $sum: "$amount" },
        },
      },
    ]);

    const statusStats = await Payment.aggregate([
      { $match: { sellerId } },
      {
        $group: {
          _id: "$paymentStatus",
          count: { $sum: 1 },
        },
      },
    ]);

    res.status(200).json({
      success: true,
      byMethod: paymentStats,
      byStatus: statusStats,
    });
  } catch (error) {
    console.error("Payment analytics error:", error.message);
    res.status(500).json({ error: "Failed to fetch payment analytics" });
  }
});

// 9. GENERATE SALES REPORT (CSV)
router.get("/seller/:sellerId/export-sales", async (req, res) => {
  try {
    const { startDate, endDate } = req.query;
    const sellerId = mongoose.Types.ObjectId(req.params.sellerId);

    const query = { seller: sellerId };
    if (startDate && endDate) {
      query.createdAt = {
        $gte: new Date(startDate),
        $lte: new Date(endDate),
      };
    }

    const sales = await Sale.find(query).sort({ createdAt: -1 });

    // Convert to CSV
    const csv = [
      ["Order ID", "Date", "Customer", "Total Amount", "Status", "Payment Status"].join(","),
      ...sales.map((s) =>
        [
          s._id,
          s.createdAt.toISOString(),
          s.buyer,
          s.totalAmount,
          s.status,
          s.paymentStatus,
        ].join(",")
      ),
    ].join("\n");

    res.setHeader("Content-Type", "text/csv");
    res.setHeader("Content-Disposition", "attachment; filename=sales-report.csv");
    res.send(csv);
  } catch (error) {
    console.error("Export error:", error.message);
    res.status(500).json({ error: "Failed to export report" });
  }
});

module.exports = router;
