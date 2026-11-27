
const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const path = require("path");

dotenv.config();

const db = require("./config/db");
const authRoutes = require("./routes/auth");
const propertyRoutes = require("./routes/properties");

const app = express();

// Middleware
app.use(cors());
app.use(express.json({ limit: "2mb" }));
app.use(express.urlencoded({
    extended: true,
    limit: "2mb"
}));

// Frontend
app.use(express.static(path.join(__dirname, "public")));

// Authentication Routes
app.use("/api/auth", authRoutes);

// Property Routes
app.use("/api/properties", propertyRoutes);

// Home Page
app.get("/", (req, res) => {
    res.sendFile(path.join(__dirname, "public", "index.html"));
});

// Server Health Check
app.get("/api/health", async (req, res) => {
    try {
        await db.query("SELECT 1");

        res.json({
            success: true,
            message: "Real Estate Portal server and database connected!"
        });

    } catch (error) {
        console.error("Database Health Check Error:", error);

        res.status(500).json({
            success: false,
            message: "Database connection failed."
        });
    }
});

// Export Express App
module.exports = app;

// Start Server Locally
if (require.main === module) {
    const PORT = process.env.PORT || 3000;

    app.listen(PORT, () => {
        console.log(
            `Real Estate Portal running at http://localhost:${PORT}`
        );
    });
}
