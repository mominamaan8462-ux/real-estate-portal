
const express = require("express");
const router = express.Router();

const db = require("../config/db");
const {
    verifyToken,
    allowAdmin,
    allowPropertyAdd
} = require("../middleware/auth");

// Get All Approved Properties
router.get("/", async (req, res) => {
    try {
        const { city, type } = req.query;

        let sql = `
            SELECT * FROM properties
            WHERE status = 'approved'
        `;

        const values = [];

        if (city) {
            sql += " AND city LIKE ?";
            values.push(`%${city}%`);
        }

        if (type && ["Buy", "Rent"].includes(type)) {
            sql += " AND type = ?";
            values.push(type);
        }

        sql += " ORDER BY id DESC";

        const [properties] = await db.query(sql, values);

        res.json({ success: true, properties });

    } catch (error) {
        console.error(error);
        res.status(500).json({
            success: false,
            message: "Unable to load properties."
        });
    }
});

// Get Logged-in Owner's Properties
router.get("/my", verifyToken, async (req, res) => {
    try {
        const [properties] = await db.query(
            "SELECT * FROM properties WHERE user_id = ? ORDER BY id DESC",
            [req.user.id]
        );

        res.json({ success: true, properties });

    } catch (error) {
        console.error(error);
        res.status(500).json({
            success: false,
            message: "Unable to load your properties."
        });
    }
});

// Get All Properties for Admin
router.get("/admin/all", verifyToken, allowAdmin, async (req, res) => {
    try {
        const [properties] = await db.query(
            "SELECT * FROM properties ORDER BY id DESC"
        );

        res.json({ success: true, properties });

    } catch (error) {
        console.error(error);
        res.status(500).json({
            success: false,
            message: "Unable to load admin properties."
        });
    }
});

// Get Property Details for Editing (Owner/Admin)
router.get("/:id/edit", verifyToken, allowPropertyAdd, async (req, res) => {
    try {
        const [properties] = await db.query(
            "SELECT * FROM properties WHERE id = ?",
            [req.params.id]
        );

        if (properties.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Property not found."
            });
        }

        const property = properties[0];

        if (
            req.user.role !== "admin" &&
            property.user_id !== req.user.id
        ) {
            return res.status(403).json({
                success: false,
                message: "You cannot access this property."
            });
        }

        res.json({
            success: true,
            property
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({
            success: false,
            message: "Unable to load property for editing."
        });
    }
});

// Get Single Approved Property Details
router.get("/:id", async (req, res) => {
    try {
        const [properties] = await db.query(
            "SELECT * FROM properties WHERE id = ? AND status = 'approved'",
            [req.params.id]
        );

        if (properties.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Property not found."
            });
        }

        res.json({
            success: true,
            property: properties[0]
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({
            success: false,
            message: "Unable to load property details."
        });
    }
});

// Add New Property
router.post("/", verifyToken, allowPropertyAdd, async (req, res) => {
    try {
        const {
            title, description, city, address,
            type, price, bedrooms, bathrooms, area
        } = req.body;

        if (
            !title || !description || !city || !address ||
            !["Buy", "Rent"].includes(type) ||
            !Number.isFinite(Number(price)) ||
            Number(price) <= 0
        ) {
            return res.status(400).json({
                success: false,
                message: "Please enter valid property details."
            });
        }

        const [result] = await db.query(
            `INSERT INTO properties
            (user_id, title, description, city, address, type,
             price, bedrooms, bathrooms, area)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [
                req.user.id,
                title.trim(),
                description.trim(),
                city.trim(),
                address.trim(),
                type,
                Number(price),
                Number(bedrooms) || 0,
                Number(bathrooms) || 0,
                Number(area) || 0
            ]
        );

        res.status(201).json({
            success: true,
            message: "Property submitted for admin approval.",
            propertyId: result.insertId
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({
            success: false,
            message: "Unable to add property."
        });
    }
});

// Edit Property
router.put("/:id", verifyToken, allowPropertyAdd, async (req, res) => {
    try {
        const {
            title, description, city, address,
            type, price, bedrooms, bathrooms, area
        } = req.body;

        if (
            !title || !description || !city || !address ||
            !["Buy", "Rent"].includes(type) ||
            !Number.isFinite(Number(price)) ||
            Number(price) <= 0
        ) {
            return res.status(400).json({
                success: false,
                message: "Please enter valid property details."
            });
        }

        const [existing] = await db.query(
            "SELECT id, user_id FROM properties WHERE id = ?",
            [req.params.id]
        );

        if (existing.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Property not found."
            });
        }

        if (
            req.user.role !== "admin" &&
            existing[0].user_id !== req.user.id
        ) {
            return res.status(403).json({
                success: false,
                message: "You cannot edit this property."
            });
        }

        await db.query(
            `UPDATE properties SET
            title = ?, description = ?, city = ?, address = ?,
            type = ?, price = ?, bedrooms = ?, bathrooms = ?,
            area = ?, status = 'pending'
            WHERE id = ?`,
            [
                title.trim(),
                description.trim(),
                city.trim(),
                address.trim(),
                type,
                Number(price),
                Number(bedrooms) || 0,
                Number(bathrooms) || 0,
                Number(area) || 0,
                req.params.id
            ]
        );

        res.json({
            success: true,
            message: "Property updated and sent for admin approval."
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({
            success: false,
            message: "Unable to edit property."
        });
    }
});

// Delete Property
router.delete("/:id", verifyToken, allowPropertyAdd, async (req, res) => {
    try {
        const [existing] = await db.query(
            "SELECT id, user_id FROM properties WHERE id = ?",
            [req.params.id]
        );

        if (existing.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Property not found."
            });
        }

        if (
            req.user.role !== "admin" &&
            existing[0].user_id !== req.user.id
        ) {
            return res.status(403).json({
                success: false,
                message: "You cannot delete this property."
            });
        }

        await db.query(
            "DELETE FROM properties WHERE id = ?",
            [req.params.id]
        );

        res.json({
            success: true,
            message: "Property deleted successfully."
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({
            success: false,
            message: "Unable to delete property."
        });
    }
});

// Admin Approve or Reject Property
router.patch("/:id/status", verifyToken, allowAdmin, async (req, res) => {
    try {
        const { status } = req.body;

        if (!["approved", "rejected"].includes(status)) {
            return res.status(400).json({
                success: false,
                message: "Invalid property status."
            });
        }

        const [result] = await db.query(
            "UPDATE properties SET status = ? WHERE id = ?",
            [status, req.params.id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                success: false,
                message: "Property not found."
            });
        }

        res.json({
            success: true,
            message: `Property ${status} successfully.`
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({
            success: false,
            message: "Unable to update property status."
        });
    }
});

module.exports = router;
