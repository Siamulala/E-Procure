require("dotenv").config();

const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const bodyParser = require("body-parser");
const apiRouter = require("./routes/api");
const authRouter = require("./routes/auth");
const shopRouter = require("./routes/shop");
const paymentsRouter = require("./routes/payments");
const notificationsRouter = require("./routes/notifications");
const reviewsRouter = require("./routes/reviews");
const bulkUploadRouter = require("./routes/bulkUpload");
const analyticsRouter = require("./routes/analytics");

const app = express();
app.use(cors());
app.use(bodyParser.json({ limit: "50mb" }));
app.use(bodyParser.urlencoded({ limit: "50mb", extended: true }));

// Connect to MongoDB
mongoose.connect("mongodb://127.0.0.1:27017/easyprocure")
  .then(() => console.log("MongoDB connected"))
  .catch((err) => console.error("MongoDB connection error:", err));

// API routes
app.use("/api", apiRouter);
app.use("/api/auth", authRouter);
app.use("/api/shop", shopRouter);
app.use("/api/payments", paymentsRouter);
app.use("/api/notifications", notificationsRouter);
app.use("/api/reviews", reviewsRouter);
app.use("/api/bulk-upload", bulkUploadRouter);
app.use("/api/analytics", analyticsRouter);

// Test route
app.get("/", (req, res) => {
  res.send("Easy‑Procure Backend Running");
});

app.listen(5000, () => console.log("Server running on http://localhost:5000"));
