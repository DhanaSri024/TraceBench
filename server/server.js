
const express = require("express");
const cors = require("cors");
require("dotenv").config();

const connectDB = require("./config/db");

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Connect to MongoDB
connectDB();

// API Routes
app.use("/api/auth", require("./routes/authRoutes"));
app.use("/api/equipment", require("./routes/equipmentRoutes"));
app.use("/api/issues", require("./routes/issueRoutes"));
app.use("/api/repairs", require("./routes/repairRoutes"));
app.use("/api/analytics", require("./routes/analyticsRoutes"));
app.use("/api/users", require("./routes/userRoutes"));

// Test route
app.get("/", (req, res) => {
  res.json({
    message: "Welcome to TraceBench API!",
    status: "Server is running",
  });
});

// Start server
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`TraceBench server running on port ${PORT}`);
});
