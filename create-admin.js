
const db = require("../config/db");
const bcrypt = require("bcryptjs");
const readline = require("readline/promises");

const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
});

async function createAdmin() {
    try {
        console.log("\n=== Create Admin Account ===\n");

        const name = (await rl.question("Admin Name: ")).trim();
        const email = (await rl.question("Admin Email: ")).trim().toLowerCase();
        const phone = (await rl.question("Admin Phone: ")).trim();
        const password = await rl.question("Admin Password: ");

        if (!name || !email || !phone || !password) {
            throw new Error("All fields are required.");
        }

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            throw new Error("Please enter a valid email.");
        }

        if (password.length < 8) {
            throw new Error("Password must contain at least 8 characters.");
        }

        const [existing] = await db.execute(
            "SELECT id FROM users WHERE email = ?",
            [email]
        );

        if (existing.length > 0) {
            throw new Error("This email is already registered.");
        }

        const hashedPassword = await bcrypt.hash(password, 12);

        await db.execute(
            `INSERT INTO users
            (name, email, phone, password, role)
            VALUES (?, ?, ?, ?, 'admin')`,
            [name, email, phone, hashedPassword]
        );

        console.log("\nAdmin account created successfully!");

    } catch (error) {
        console.error("\nAdmin Setup Error:", error.message);
    } finally {
        rl.close();
        await db.end();
    }
}

createAdmin();
