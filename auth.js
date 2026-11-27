
const jwt = require("jsonwebtoken");

// Verify Login Token
function verifyToken(req, res, next) {
    try {
        const authHeader = req.headers.authorization;

        if (!authHeader || !authHeader.startsWith("Bearer ")) {
            return res.status(401).json({
                success: false,
                message: "Please login first."
            });
        }

        if (!process.env.JWT_SECRET) {
            console.error("JWT_SECRET is missing.");

            return res.status(500).json({
                success: false,
                message: "Server authentication configuration error."
            });
        }

        const token = authHeader.split(" ")[1];

        if (!token) {
            return res.status(401).json({
                success: false,
                message: "Login token is missing."
            });
        }

        const decoded = jwt.verify(
            token,
            process.env.JWT_SECRET
        );

        // Validate Token Data
        if (
            !Number.isInteger(decoded.id) ||
            decoded.id <= 0 ||
            !["admin", "owner"].includes(decoded.role)
        ) {
            return res.status(401).json({
                success: false,
                message: "Invalid login token."
            });
        }

        req.user = decoded;

        next();

    } catch (error) {
        return res.status(401).json({
            success: false,
            message: "Invalid or expired login token."
        });
    }
}

// Allow Admin Only
function allowAdmin(req, res, next) {
    if (!req.user || req.user.role !== "admin") {
        return res.status(403).json({
            success: false,
            message: "Admin access required."
        });
    }

    next();
}

// Allow Property Owner or Admin
function allowPropertyAdd(req, res, next) {
    if (
        !req.user ||
        !["owner", "admin"].includes(req.user.role)
    ) {
        return res.status(403).json({
            success: false,
            message: "You are not allowed to add properties."
        });
    }

    next();
}

module.exports = {
    verifyToken,
    allowAdmin,
    allowPropertyAdd
};
