import { test, expect, afterAll, beforeAll, beforeEach } from "vitest";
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

    const result = await pool.query("SELECT * FROM products WHERE name = $1", ["Keyboard"])

    expect(result.rows.length).toBe(1);
    expect(result.rows[0].name).toBe("Keyboard")
});

test("GET /products return all products", async () => {
    await pool.query("INSERT INTO products (name,price) values ($1 , $2), ($3, $4)", ["Keyboard", 25000, "Mouse", 15000])

    const response = await request(app).get("/products")

    expect(response.statusCode).toBe(200)
    expect(Array.isArray(response.body)).toBe(true)
    expect(response.body.length).toBe(2)

    expect(response.body[0].name).toBe("Keyboard")
    expect(response.body[1].name).toBe("Mouse")

    expect(response.body[0].price).toBe("25000.00")
    expect(response.body[1].price).toBe("15000.00")
})

test("PATCH /products/:id updates a product price", async () => {

    const result = await pool.query("INSERT INTO products (name , price) VALUES ($1 , $2) RETURNING *", ["Keyboard", 25000])

    const productId = result.rows[0].id;

    const response = await request(app).patch(`/products/${productId}`).send({
        price: 30000
    })
    expect(response.statusCode).toBe(200);
    expect(response.body.price).toBe("30000.00")
    expect(response.body.name).toBe("Keyboard")



    const updatedProduct = await pool.query("SELECT * FROM products WHERE id = $1", [productId])

    expect(updatedProduct.rows[0].price).toBe("30000.00")
});

test("DELETE /products/:id removes a products", async () => {
    const result = await pool.query("INSERT INTO products (name , price) VALUES ($1 , $2) RETURNING *", ["Keyboard", 25000])

    const productId = result.rows[0].id;

    const response = await request(app).delete(`/products/${productId}`)

    expect(response.statusCode).toBe(204)

    const eliminatedProduct = await pool.query("SELECT * FROM products WHERE id = $1", [productId]);

    expect(eliminatedProduct.rows.length).toBe(0);
})

test.each([
    ["negative price", -100],
    ["zero price", 0],
    ["null price", null],
    ["string price", "25000"],
    ["missing price", undefined]
])("POST /products rejects %s", async (description, price) => {
    const response = await request(app)
        .post("/products")
        .send({
            name: "Keyboard",
            price
        });

    expect(response.statusCode).toBe(400)
    expect(response.body.error).toBe("Invalid price")

    const product = await pool.query("SELECT * FROM products WHERE name = $1", ["Keyboard"])

    expect(product.rows.length).toBe(0);

});

test.each([
    ["PATCH", "/products/999", 404],
    ["DELETE", "/products/999", 404]
])("%s returns 404 for a missing product", async (method, url, expectedStatus) => {
    let response;

    if (method === "PATCH") {
        response = await request(app).patch(url).send({
            price: 30000
        })
    } else {
        response = await request(app).delete(url);
    }

    expect(response.statusCode).toBe(expectedStatus);
    expect(response.body.error).toBe("Product not found")


});

test.each([
    ["PATCH", "/products/abc"],
    ["PATCH", "/products/0"],
    ["PATCH", "/products/-5"],
    ["DELETE", "/products/abc"],
    ["DELETE", "/products/0"],
    ["DELETE", "/products/-5"]
])("%s rejects invalid id at %s", async (method, url) => {
    let response;

    if (method === "PATCH") {
        response = await request(app).patch(url).send({
            price: 30000
        })
    } else {
        response = await request(app).delete(url)
    }

    expect(response.statusCode).toBe(400);
    expect(response.body.error).toBe("Invalid id")
});

test("GET /products/:id returns an existing product", async () => {
    const result = await pool.query("INSERT INTO products (name , price) VALUES ($1, $2) RETURNING *", ["COMPUTADORA", 40000])

    const productId = result.rows[0].id;

    const response = await request(app).get(`/products/${productId}`)

    expect(response.statusCode).toBe(200);

    expect(response.body.id).toBe(productId);
    expect(response.body.name).toBe("COMPUTADORA");
    expect(response.body.price).toBe("40000.00")
});

test.each([
    ["/products/999", 404, "Product not found"],
    ["/products/abc", 400, "Invalid id"],
    ["/products/0", 400, "Invalid id"],
    ["/products/-5", 400, "Invalid id"]
])("GET %s returns HTTP %s", async (url, expectedStatus, expectedError) => {
    const response = await request(app).get(url);

    expect(response.statusCode).toBe(expectedStatus);
    expect(response.body.error).toBe(expectedError)
});

afterAll(async () => {
    await pool.end();
});
