const express = require("express");
const multer = require("multer");
const csv = require("csv-parser");
const xlsx = require("xlsx");
const fs = require("fs");
const router = express.Router();
const Product = require("../models/Product");
const { InventoryHistory } = require("../models/InventoryTracking");

// Multer configuration
const upload = multer({ dest: "uploads/" });

// 1. UPLOAD AND PARSE CSV
router.post("/csv", upload.single("file"), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: "No file uploaded" });
    }

    const { sellerId } = req.body;
    if (!sellerId) {
      return res.status(400).json({ error: "Seller ID required" });
    }

    const results = [];
    const errors = [];
    let processedCount = 0;

    fs.createReadStream(req.file.path)
      .pipe(csv())
      .on("data", (row) => {
        results.push(row);
      })
      .on("end", async () => {
        // Process products
        for (let i = 0; i < results.length; i++) {
          try {
            const row = results[i];

            // Validate required fields
            if (!row.name || !row.price || !row.stock) {
              errors.push({
                row: i + 1,
                error: "Missing required fields: name, price, stock",
              });
              continue;
            }

            // Create product
            const product = new Product({
              name: row.name.trim(),
              description: row.description || "",
              category: row.category || "Uncategorized",
              price: parseFloat(row.price),
              originalPrice: parseFloat(row.originalPrice) || parseFloat(row.price),
              discount: parseFloat(row.discount) || 0,
              stock: parseInt(row.stock),
              supplier: row.supplier || "Direct",
              sku: row.sku || `SKU-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
              images: row.images ? row.images.split(";") : [],
              seller: sellerId,
              rating: 0,
              reviews: 0,
            });

            await product.save();

            // Log inventory change
            await InventoryHistory.create({
              productId: product._id,
              sellerId,
              previousStock: 0,
              newStock: product.stock,
              quantityChanged: product.stock,
              reason: "restock",
              notes: "Initial stock from bulk upload",
            });

            processedCount++;
          } catch (error) {
            errors.push({
              row: i + 1,
              error: error.message,
            });
          }
        }

        // Clean up uploaded file
        fs.unlinkSync(req.file.path);

        res.status(200).json({
          success: true,
          message: `Bulk upload completed. ${processedCount} products added.`,
          processedCount,
          totalRows: results.length,
          errors: errors.length > 0 ? errors : undefined,
        });
      })
      .on("error", (error) => {
        fs.unlinkSync(req.file.path);
        res.status(500).json({ error: "CSV parsing error", details: error.message });
      });
  } catch (error) {
    console.error("CSV upload error:", error.message);
    if (req.file) fs.unlinkSync(req.file.path);
    res.status(500).json({ error: "File upload failed" });
  }
});

// 2. UPLOAD AND PARSE EXCEL
router.post("/excel", upload.single("file"), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: "No file uploaded" });
    }

    const { sellerId } = req.body;
    if (!sellerId) {
      return res.status(400).json({ error: "Seller ID required" });
    }

    // Read Excel file
    const workbook = xlsx.readFile(req.file.path);
    const sheetName = workbook.SheetNames[0];
    const worksheet = workbook.Sheets[sheetName];
    const rows = xlsx.utils.sheet_to_json(worksheet);

    const errors = [];
    let processedCount = 0;

    // Process each row
    for (let i = 0; i < rows.length; i++) {
      try {
        const row = rows[i];

        if (!row.name || !row.price || !row.stock) {
          errors.push({
            row: i + 2, // Excel rows start at 2 (header + 1)
            error: "Missing required fields: name, price, stock",
          });
          continue;
        }

        const product = new Product({
          name: String(row.name).trim(),
          description: row.description || "",
          category: row.category || "Uncategorized",
          price: parseFloat(row.price),
          originalPrice: parseFloat(row.originalPrice) || parseFloat(row.price),
          discount: parseFloat(row.discount) || 0,
          stock: parseInt(row.stock),
          supplier: row.supplier || "Direct",
          sku: row.sku || `SKU-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
          images: row.images ? String(row.images).split(";") : [],
          seller: sellerId,
          rating: 0,
          reviews: 0,
        });

        await product.save();

        await InventoryHistory.create({
          productId: product._id,
          sellerId,
          previousStock: 0,
          newStock: product.stock,
          quantityChanged: product.stock,
          reason: "restock",
          notes: "Initial stock from bulk upload",
        });

        processedCount++;
      } catch (error) {
        errors.push({
          row: i + 2,
          error: error.message,
        });
      }
    }

    fs.unlinkSync(req.file.path);

    res.status(200).json({
      success: true,
      message: `Bulk upload completed. ${processedCount} products added.`,
      processedCount,
      totalRows: rows.length,
      errors: errors.length > 0 ? errors : undefined,
    });
  } catch (error) {
    console.error("Excel upload error:", error.message);
    if (req.file) fs.unlinkSync(req.file.path);
    res.status(500).json({ error: "Excel parsing failed", details: error.message });
  }
});

// 3. DOWNLOAD CSV TEMPLATE
router.get("/template/csv", (req, res) => {
  try {
    const template = `name,description,category,price,originalPrice,discount,stock,supplier,sku,images
Test Product 1,High-quality product,Electronics,2500.00,3000.00,15,50,Supplier A,SKU-001,https://example.com/image1.jpg;https://example.com/image2.jpg
Test Product 2,Another great product,Audio,1500.00,2000.00,25,30,Supplier B,SKU-002,https://example.com/image3.jpg
Test Product 3,Best seller,Accessories,800.00,1000.00,20,100,Supplier C,SKU-003,`;

    res.setHeader("Content-Type", "text/csv");
    res.setHeader("Content-Disposition", "attachment; filename=products-template.csv");
    res.send(template);
  } catch (error) {
    res.status(500).json({ error: "Failed to generate template" });
  }
});

// 4. GET UPLOAD HISTORY
router.get("/history/:sellerId", async (req, res) => {
  try {
    const { page = 1, limit = 10 } = req.query;
    const skip = (page - 1) * limit;

    // Get products added by seller (pagination)
    const products = await Product.find({ seller: req.params.sellerId })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await Product.countDocuments({
      seller: req.params.sellerId,
    });

    res.status(200).json({
      success: true,
      products,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch upload history" });
  }
});

// 5. VALIDATE BULK DATA (without uploading)
router.post("/validate", upload.single("file"), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: "No file uploaded" });
    }

    const fileType = req.file.mimetype;
    const results = [];
    const errors = [];

    if (fileType === "text/csv") {
      await new Promise((resolve, reject) => {
        fs.createReadStream(req.file.path)
          .pipe(csv())
          .on("data", (row) => results.push(row))
          .on("error", reject)
          .on("end", resolve);
      });
    } else if (
      fileType ===
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
    ) {
      const workbook = xlsx.readFile(req.file.path);
      const worksheet = workbook.Sheets[workbook.SheetNames[0]];
      const rows = xlsx.utils.sheet_to_json(worksheet);
      results.push(...rows);
    } else {
      fs.unlinkSync(req.file.path);
      return res
        .status(400)
        .json({ error: "Unsupported file type. Use CSV or Excel." });
    }

    // Validate each row
    for (let i = 0; i < results.length; i++) {
      const row = results[i];
      const rowErrors = [];

      if (!row.name) rowErrors.push("Missing product name");
      if (!row.price) rowErrors.push("Missing price");
      if (!row.stock) rowErrors.push("Missing stock");
      if (isNaN(parseFloat(row.price))) rowErrors.push("Price must be a number");
      if (isNaN(parseInt(row.stock))) rowErrors.push("Stock must be a number");

      if (rowErrors.length > 0) {
        errors.push({
          row: i + 2,
          fields: rowErrors,
        });
      }
    }

    fs.unlinkSync(req.file.path);

    if (errors.length > 0) {
      return res.status(400).json({
        success: false,
        message: `Validation failed for ${errors.length} rows`,
        errors,
        totalRows: results.length,
        validRows: results.length - errors.length,
      });
    }

    res.status(200).json({
      success: true,
      message: `All ${results.length} rows are valid`,
      totalRows: results.length,
      validRows: results.length,
    });
  } catch (error) {
    console.error("Validation error:", error.message);
    if (req.file) fs.unlinkSync(req.file.path);
    res.status(500).json({ error: "Validation failed", details: error.message });
  }
});

module.exports = router;
