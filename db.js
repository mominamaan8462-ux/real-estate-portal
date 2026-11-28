
const mysql = require("mysql2/promise");
require("dotenv").config();

const isLocalDatabase =
    process.env.DB_HOST === "localhost" ||
    process.env.DB_HOST === "127.0.0.1";

const db = mysql.createPool({
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT || 3306),
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,

    waitForConnections: true,
    connectionLimit: 5,
    queueLimit: 0,

    ...(isLocalDatabase
        ? {}
        : {
            ssl: {
                minVersion: "TLSv1.2",
                rejectUnauthorized: true
            }
        })
});

module.exports = db;
