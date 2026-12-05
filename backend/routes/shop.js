const express = require("express");
const router = express.Router();
const Product = require("../models/Product");
const SellerProfile = require("../models/SellerProfile");
const Sale = require("../models/Sale");
const Cart = require("../models/Cart");

// Get all products with filters
router.get("/products", async (req, res) => {
  try {
    const { category, minPrice, maxPrice, search, sort, seller } = req.query;
    let filter = { isActive: true };

    if (category) filter.category = category;
    if (seller) filter.seller = seller;
    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: "i" } },
        { description: { $regex: search, $options: "i" } },
      ];
    }

    if (minPrice || maxPrice) {
      filter.price = {};
      if (minPrice) filter.price.$gte = parseFloat(minPrice);
      if (maxPrice) filter.price.$lte = parseFloat(maxPrice);
    }

    let query = Product.find(filter)
      .populate("supplier", "name email")
      .populate("seller", "name email");

    if (sort === "price-asc") query = query.sort({ price: 1 });
    else if (sort === "price-desc") query = query.sort({ price: -1 });
    else if (sort === "rating") query = query.sort({ rating: -1 });
    else query = query.sort({ createdAt: -1 });

    const products = await query;
    res.json(products);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get single product details
router.get("/products/:id", async (req, res) => {
  try {
    const product = await Product.findById(req.params.id)
      .populate("supplier")
      .populate("seller");
    if (!product) return res.status(404).json({ error: "Product not found" });
    res.json(product);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Add product (seller only)
router.post("/products", async (req, res) => {
  try {
    const { name, description, category, price, originalPrice, discount, stock, images, seller, supplier, sku } = req.body;

    if (!name || !description || !category || !price || stock === undefined || !seller) {
      return res.status(400).json({ error: "Missing required fields" });
    }

    const product = new Product({
      name,
      description,
      category,
      price,
      originalPrice: originalPrice || price,
      discount: discount || 0,
      stock,
      images: images || [],
      seller,
      supplier,
      sku: sku || `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      currency: "KES",
    });

    const savedProduct = await product.save();

    // Update seller profile
    if (seller) {
      await SellerProfile.findOneAndUpdate(
        { userId: seller },
        { $inc: { totalProducts: 1 } },
        { new: true }
      );
    }

    res.status(201).json(savedProduct);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Update product (seller only)
router.put("/products/:id", async (req, res) => {
  try {
    const { name, description, category, price, stock, images, discount } = req.body;
    const product = await Product.findByIdAndUpdate(
      req.params.id,
      { name, description, category, price, stock, images, discount, updatedAt: Date.now() },
      { new: true }
    );
    if (!product) return res.status(404).json({ error: "Product not found" });
    res.json(product);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Delete product (seller only)
router.delete("/products/:id", async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ error: "Product not found" });

    const seller = product.seller;
    await Product.findByIdAndDelete(req.params.id);

    // Update seller profile
    if (seller) {
      await SellerProfile.findOneAndUpdate(
        { userId: seller },
        { $inc: { totalProducts: -1 } },
        { new: true }
      );
    }

    res.json({ message: "Product deleted successfully" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get seller profile
router.get("/seller/:userId", async (req, res) => {
  try {
    const seller = await SellerProfile.findOne({ userId: req.params.userId });
    if (!seller) return res.status(404).json({ error: "Seller not found" });
    res.json(seller);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Create/Update seller profile
router.post("/seller", async (req, res) => {
  try {
    const { userId, storeName, storeDescription, logo, storeBanner, businessType, storeEmail, storePhone, address, socialLinks, policies } = req.body;

    if (!userId || !storeName) {
      return res.status(400).json({ error: "Missing required fields" });
    }

    let sellerProfile = await SellerProfile.findOne({ userId });
    if (sellerProfile) {
      sellerProfile = await SellerProfile.findOneAndUpdate(
        { userId },
        { storeName, storeDescription, logo, storeBanner, businessType, storeEmail, storePhone, address, socialLinks, policies, updatedAt: Date.now() },
        { new: true }
      );
    } else {
      sellerProfile = new SellerProfile({
        userId,
        storeName,
        storeDescription,
        logo,
        storeBanner,
        businessType,
        storeEmail,
        storePhone,
        address,
        socialLinks,
        policies,
        currency: "KES",
      });
      await sellerProfile.save();
    }

    res.json(sellerProfile);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Add to cart
router.post("/cart/add", async (req, res) => {
  try {
    const { buyer, productID, quantity } = req.body;

    if (!buyer || !productID || !quantity) {
      return res.status(400).json({ error: "Missing required fields" });
    }

    const product = await Product.findById(productID);
    if (!product) return res.status(404).json({ error: "Product not found" });

    if (product.stock < quantity) {
      return res.status(400).json({ error: "Insufficient stock" });
    }

    let cart = await Cart.findOne({ buyer });
    if (!cart) {
      cart = new Cart({ buyer, items: [], currency: "KES" });
    }

    const existingItem = cart.items.find((item) => item.productID.toString() === productID);
    if (existingItem) {
      existingItem.quantity += quantity;
    } else {
      cart.items.push({
        productID,
        quantity,
        price: product.price,
        currency: "KES",
      });
    }

    cart.totalItems = cart.items.reduce((sum, item) => sum + item.quantity, 0);
    cart.totalAmount = cart.items.reduce((sum, item) => sum + item.quantity * item.price, 0);
    cart.updatedAt = Date.now();

    await cart.save();
    res.json(cart);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get cart
router.get("/cart/:buyer", async (req, res) => {
  try {
    const cart = await Cart.findOne({ buyer: req.params.buyer }).populate("items.productID");
    if (!cart) return res.status(404).json({ error: "Cart not found" });
    res.json(cart);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Remove from cart
router.post("/cart/remove", async (req, res) => {
  try {
    const { buyer, productID } = req.body;
    const cart = await Cart.findOne({ buyer });
    if (!cart) return res.status(404).json({ error: "Cart not found" });

    cart.items = cart.items.filter((item) => item.productID.toString() !== productID);
    cart.totalItems = cart.items.reduce((sum, item) => sum + item.quantity, 0);
    cart.totalAmount = cart.items.reduce((sum, item) => sum + item.quantity * item.price, 0);
    cart.updatedAt = Date.now();

    await cart.save();
    res.json(cart);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Checkout (create sale)
router.post("/checkout", async (req, res) => {
  try {
    const { buyer, shippingAddress, paymentMethod } = req.body;
    const cart = await Cart.findOne({ buyer }).populate("items.productID");
    if (!cart || cart.items.length === 0) {
      return res.status(400).json({ error: "Cart is empty" });
    }

    const orderNumber = `ORD-${Date.now()}`;
    const sale = new Sale({
      orderNumber,
      buyer,
      products: cart.items.map((item) => ({
        productID: item.productID._id,
        quantity: item.quantity,
        price: item.price,
        currency: "KES",
      })),
      totalAmount: cart.totalAmount,
      currency: "KES",
      shippingAddress,
      paymentMethod,
      seller: cart.items[0].productID.seller,
    });

    await sale.save();

    // Clear cart
    await Cart.findOneAndDelete({ buyer });

    res.status(201).json(sale);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get seller's sales
router.get("/sales/seller/:seller", async (req, res) => {
  try {
    const sales = await Sale.find({ seller: req.params.seller })
      .populate("buyer", "name email")
      .populate("products.productID");
    res.json(sales);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get buyer's orders
router.get("/orders/buyer/:buyer", async (req, res) => {
  try {
    const orders = await Sale.find({ buyer: req.params.buyer })
      .populate("seller", "name email")
      .populate("products.productID");
    res.json(orders);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Update sale status
router.put("/sales/:id/status", async (req, res) => {
  try {
    const { status } = req.body;
    if (!["pending", "confirmed", "shipped", "delivered", "cancelled"].includes(status)) {
      return res.status(400).json({ error: "Invalid status" });
    }

    const sale = await Sale.findByIdAndUpdate(
      req.params.id,
      { status, updatedAt: Date.now() },
      { new: true }
    );
    res.json(sale);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
