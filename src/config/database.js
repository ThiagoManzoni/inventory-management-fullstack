const { Pool } = require("pg");
const path = require("node:path");

const envFile = process.env.NODE_ENV === "test"
    ? ".env.test"
    : ".env";

require("dotenv").config({
    path: path.resolve(process.cwd(), envFile)
});

if (
    process.env.NODE_ENV === "test" &&
    process.env.DB_NAME !== "inventory_management_test_db"
) {
    throw new Error("Invalid test database configuration");
}

const pool = new Pool({
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT),
    database: process.env.DB_NAME,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD
});

module.exports = pool;