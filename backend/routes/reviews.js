const express = require("express");
const router = express.Router();
const Review = require("../models/Review");
const Product = require("../models/Product");
const Notification = require("../models/Notification");

// 1. CREATE PRODUCT REVIEW
router.post("/", async (req, res) => {
  try {
    const {
      productId,
      sellerId,
      buyerId,
      orderId,
      rating,
      title,
      comment,
      aspectRatings = {},
      images = [],
    } = req.body;

    if (!productId || !sellerId || !buyerId || !rating || !title || !comment) {
      return res.status(400).json({ error: "Missing required fields" });
    }

    if (rating < 1 || rating > 5) {
      return res.status(400).json({ error: "Rating must be between 1 and 5" });
    }

    // Check if user already reviewed this product
    const existingReview = await Review.findOne({
      productId,
      buyerId,
    });

    if (existingReview) {
      return res
        .status(400)
        .json({ error: "You have already reviewed this product" });
    }

    const review = new Review({
      productId,
      sellerId,
      buyerId,
      orderId,
      rating,
      title,
      comment,
      aspectRatings,
      images,
      status: "pending",
    });

    await review.save();

    // Notify seller about new review
    await Notification.create({
      userId: sellerId,
      userType: "seller",
      type: "product_review",
      title: "New Product Review",
      message: `Your product has received a new ${rating}-star review`,
      relatedId: review._id,
      relatedModel: "Review",
      channels: { inApp: { status: "unread" } },
      metadata: {
        productId: productId.toString(),
        rating,
        reviewId: review._id.toString(),
      },
    });

    res.status(201).json({
      success: true,
      message: "Review submitted for moderation",
      review,
    });
  } catch (error) {
    console.error("Create review error:", error.message);
    res.status(500).json({ error: "Failed to create review" });
  }
});

// 2. GET PRODUCT REVIEWS (Paginated)
router.get("/product/:productId", async (req, res) => {
  try {
    const { page = 1, limit = 10, sortBy = "createdAt" } = req.query;
    const skip = (page - 1) * limit;

    const reviews = await Review.find({
      productId: req.params.productId,
      status: "approved",
      isVisible: true,
    })
      .sort({ [sortBy]: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await Review.countDocuments({
      productId: req.params.productId,
      status: "approved",
      isVisible: true,
    });

    // Calculate average rating
    const ratings = await Review.aggregate([
      {
        $match: {
          productId: mongoose.Types.ObjectId(req.params.productId),
          status: "approved",
        },
      },
      {
        $group: {
          _id: null,
          averageRating: { $avg: "$rating" },
          totalReviews: { $sum: 1 },
          ratingDistribution: {
            $push: "$rating",
          },
        },
      },
    ]);

    const ratingStats = ratings[0] || {
      averageRating: 0,
      totalReviews: 0,
    };

    // Calculate rating breakdown
    const breakdown = {
      5: 0,
      4: 0,
      3: 0,
      2: 0,
      1: 0,
    };

    if (ratingStats.ratingDistribution) {
      ratingStats.ratingDistribution.forEach((r) => {
        breakdown[r]++;
      });
    }

    res.status(200).json({
      success: true,
      reviews,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit),
      },
      ratings: {
        average: parseFloat(ratingStats.averageRating.toFixed(1)),
        total: ratingStats.totalReviews,
        breakdown,
      },
    });
  } catch (error) {
    console.error("Get reviews error:", error.message);
    res.status(500).json({ error: "Failed to fetch reviews" });
  }
});

// 3. GET SELLER'S REVIEWS (All products)
router.get("/seller/:sellerId", async (req, res) => {
  try {
    const { page = 1, limit = 10 } = req.query;
    const skip = (page - 1) * limit;

    const reviews = await Review.find({
      sellerId: req.params.sellerId,
      status: "approved",
    })
      .populate("productId", "name")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await Review.countDocuments({
      sellerId: req.params.sellerId,
      status: "approved",
    });

    // Calculate seller average rating
    const stats = await Review.aggregate([
      { $match: { sellerId: mongoose.Types.ObjectId(req.params.sellerId) } },
      {
        $group: {
          _id: null,
          averageRating: { $avg: "$rating" },
          totalReviews: { $sum: 1 },
        },
      },
    ]);

    res.status(200).json({
      success: true,
      reviews,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit),
      },
      sellerRating:
        stats[0] || { averageRating: 0, totalReviews: 0 },
    });
  } catch (error) {
    console.error("Get seller reviews error:", error.message);
    res.status(500).json({ error: "Failed to fetch seller reviews" });
  }
});

// 4. SELLER RESPONSE TO REVIEW
router.put("/:reviewId/response", async (req, res) => {
  try {
    const { text } = req.body;

    if (!text || text.trim().length === 0) {
      return res.status(400).json({ error: "Response text required" });
    }

    const review = await Review.findByIdAndUpdate(
      req.params.reviewId,
      {
        sellerResponse: {
          text,
          respondedAt: new Date(),
        },
      },
      { new: true }
    );

    if (!review) {
      return res.status(404).json({ error: "Review not found" });
    }

    // Notify buyer
    await Notification.create({
      userId: review.buyerId,
      userType: "buyer",
      type: "product_review",
      title: "Seller Response",
      message: "The seller has responded to your review",
      relatedId: review._id,
      relatedModel: "Review",
      channels: { inApp: { status: "unread" } },
    });

    res.status(200).json({
      success: true,
      message: "Response added",
      review,
    });
  } catch (error) {
    console.error("Add response error:", error.message);
    res.status(500).json({ error: "Failed to add response" });
  }
});

// 5. MARK REVIEW AS HELPFUL
router.put("/:reviewId/helpful", async (req, res) => {
  try {
    const review = await Review.findByIdAndUpdate(
      req.params.reviewId,
      { $inc: { helpful: 1 } },
      { new: true }
    );

    if (!review) {
      return res.status(404).json({ error: "Review not found" });
    }

    res.status(200).json({
      success: true,
      message: "Marked as helpful",
      helpful: review.helpful,
    });
  } catch (error) {
    res.status(500).json({ error: "Failed to update review" });
  }
});

// 6. MARK REVIEW AS UNHELPFUL
router.put("/:reviewId/unhelpful", async (req, res) => {
  try {
    const review = await Review.findByIdAndUpdate(
      req.params.reviewId,
      { $inc: { unhelpful: 1 } },
      { new: true }
    );

    if (!review) {
      return res.status(404).json({ error: "Review not found" });
    }

    res.status(200).json({
      success: true,
      message: "Marked as unhelpful",
      unhelpful: review.unhelpful,
    });
  } catch (error) {
    res.status(500).json({ error: "Failed to update review" });
  }
});

// 7. REPORT REVIEW
router.post("/:reviewId/report", async (req, res) => {
  try {
    const review = await Review.findByIdAndUpdate(
      req.params.reviewId,
      { $inc: { reportedCount: 1 } },
      { new: true }
    );

    if (!review) {
      return res.status(404).json({ error: "Review not found" });
    }

    // Auto-hide if reported too many times
    if (review.reportedCount >= 5) {
      review.isVisible = false;
      await review.save();
    }

    res.status(200).json({
      success: true,
      message: "Review reported",
      reportCount: review.reportedCount,
    });
  } catch (error) {
    res.status(500).json({ error: "Failed to report review" });
  }
});

// 8. APPROVE REVIEW (Admin)
router.put("/:reviewId/approve", async (req, res) => {
  try {
    const review = await Review.findByIdAndUpdate(
      req.params.reviewId,
      {
        status: "approved",
        isVisible: true,
      },
      { new: true }
    );

    if (!review) {
      return res.status(404).json({ error: "Review not found" });
    }

    // Update product rating
    await updateProductRating(review.productId);

    res.status(200).json({
      success: true,
      message: "Review approved",
      review,
    });
  } catch (error) {
    res.status(500).json({ error: "Failed to approve review" });
  }
});

// 9. REJECT REVIEW (Admin)
router.put("/:reviewId/reject", async (req, res) => {
  try {
    const { reason } = req.body;

    const review = await Review.findByIdAndUpdate(
      req.params.reviewId,
      {
        status: "rejected",
        isVisible: false,
        moderationNotes: reason,
      },
      { new: true }
    );

    if (!review) {
      return res.status(404).json({ error: "Review not found" });
    }

    res.status(200).json({
      success: true,
      message: "Review rejected",
      review,
    });
  } catch (error) {
    res.status(500).json({ error: "Failed to reject review" });
  }
});

// 10. UPDATE PRODUCT RATING HELPER
async function updateProductRating(productId) {
  try {
    const ratings = await Review.aggregate([
      {
        $match: {
          productId: mongoose.Types.ObjectId(productId),
          status: "approved",
        },
      },
      {
        $group: {
          _id: null,
          averageRating: { $avg: "$rating" },
          totalReviews: { $sum: 1 },
        },
      },
    ]);

    if (ratings.length > 0) {
      await Product.findByIdAndUpdate(productId, {
        rating: parseFloat(ratings[0].averageRating.toFixed(1)),
        reviews: ratings[0].totalReviews,
      });
    }
  } catch (error) {
    console.error("Update product rating error:", error.message);
  }
}

module.exports = router;
