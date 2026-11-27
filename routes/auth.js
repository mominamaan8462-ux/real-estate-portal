
const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const db = require("../config/db");

const router = express.Router();


// ================================
// USER REGISTRATION
// ================================

router.post("/register", async (req, res) => {

    try {

        const { name, email, phone, password, role } = req.body;


        // Required Fields
        if (!name || !email || !phone || !password || !role) {

            return res.status(400).json({
                success: false,
                message: "Please fill all required fields."
            });

        }


        const cleanName = String(name).trim();

        const cleanEmail = String(email).trim().toLowerCase();

        const cleanPhone = String(phone).trim();


        // Name Validation
        if (cleanName.length < 2 || cleanName.length > 100) {

            return res.status(400).json({
                success: false,
                message: "Name must be between 2 and 100 characters."
            });

        }


        // Email Validation
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {

            return res.status(400).json({
                success: false,
                message: "Please enter a valid email address."
            });

        }


        // Phone Validation
        if (cleanPhone.length < 7 || cleanPhone.length > 20) {

            return res.status(400).json({
                success: false,
                message: "Please enter a valid phone number."
            });

        }


        // Password Validation
        if (
            typeof password !== "string" ||
            password.length < 8
        ) {

            return res.status(400).json({
                success: false,
                message: "Password must be at least 8 characters."
            });

        }


        // Public Registration Only For Owners
        if (role !== "owner") {

            return res.status(400).json({
                success: false,
                message: "Only property owner registration is allowed."
            });

        }


        // Check Duplicate Email
        const [existingUsers] = await db.query(
            "SELECT id FROM users WHERE email = ?",
            [cleanEmail]
        );


        if (existingUsers.length > 0) {

            return res.status(409).json({
                success: false,
                message: "Email is already registered."
            });

        }


        // Hash Password
        const hashedPassword = await bcrypt.hash(password, 10);


        // Save Owner
        await db.query(

            `INSERT INTO users
            (name, email, phone, password, role)
            VALUES (?, ?, ?, ?, ?)`,

            [
                cleanName,
                cleanEmail,
                cleanPhone,
                hashedPassword,
                "owner"
            ]

        );


        res.status(201).json({

            success: true,

            message: "Registration successful."

        });


    } catch (error) {

        console.error("Registration Error:", error);


        if (error.code === "ER_DUP_ENTRY") {

            return res.status(409).json({
                success: false,
                message: "Email is already registered."
            });

        }


        res.status(500).json({
            success: false,
            message: "Registration failed. Please try again."
        });

    }

});


// ================================
// USER LOGIN
// ================================

router.post("/login", async (req, res) => {

    try {

        const { email, password } = req.body;


        // Required Fields
        if (
            typeof email !== "string" ||
            typeof password !== "string" ||
            !email.trim() ||
            !password
        ) {

            return res.status(400).json({
                success: false,
                message: "Email and password are required."
            });

        }


        // JWT Secret Check
        if (!process.env.JWT_SECRET) {

            console.error("JWT_SECRET is missing.");

            return res.status(500).json({
                success: false,
                message: "Server authentication configuration error."
            });

        }


        const cleanEmail = email.trim().toLowerCase();


        // Find User
        const [users] = await db.query(

            `SELECT id, name, email, password, role
            FROM users
            WHERE email = ?`,

            [cleanEmail]

        );


        if (users.length === 0) {

            return res.status(401).json({
                success: false,
                message: "Invalid email or password."
            });

        }


        const user = users[0];


        // Verify Password
        const isMatch = await bcrypt.compare(
            password,
            user.password
        );


        if (!isMatch) {

            return res.status(401).json({
                success: false,
                message: "Invalid email or password."
            });

        }


        // Verify User Role
        if (!["admin", "owner"].includes(user.role)) {

            return res.status(403).json({
                success: false,
                message: "Account role is not valid."
            });

        }


        // Create JWT Token
        const token = jwt.sign(

            {
                id: user.id,
                role: user.role
            },

            process.env.JWT_SECRET,

            {
                expiresIn: "1d"
            }

        );


        res.json({

            success: true,

            message: "Login successful.",

            token,

            user: {
                id: user.id,
                name: user.name,
                email: user.email,
                role: user.role
            }

        });


    } catch (error) {

        console.error("Login Error:", error);

        res.status(500).json({
            success: false,
            message: "Login failed. Please try again."
        });

    }

});


module.exports = router;
