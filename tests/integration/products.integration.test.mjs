import { test, expect, afterAll , beforeAll, beforeEach } from "vitest";
import request from "supertest";
import { createRequire } from "node:module";
const require = createRequire(import.meta.url);

const pool = require("../../src/config/database.js");
const app = require("../../src/app.js");
beforeEach(async () => {
    await pool.query("TRUNCATE TABLE products RESTART IDENTITY")
})

beforeAll(async () => {
    const result = await pool.query("SELECT current_database()");

    expect(result.rows[0].current_database)
        .toBe("inventory_management_test_db");
});

test("POST /products creates a product", async () => {
    const response = await request(app)
        .post("/products")
        .send({
            name: "Keyboard",
            price: 25000
        });
    
    expect(response.statusCode).toBe(201);
    expect(response.body.name).toBe("Keyboard");
    expect(response.body.price).toBe("25000.00");

    const result = await pool.query("SELECT * FROM products WHERE name = $1" , ["Keyboard"])

    expect(result.rows.length).toBe(1);
    expect(result.rows[0].name).toBe("Keyboard")
});

afterAll(async () => {
    await pool.end();
});