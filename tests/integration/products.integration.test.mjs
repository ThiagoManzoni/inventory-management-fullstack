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

    expect(Array.isArray(response.body.data)).toBe(true)
    expect(response.body.data.length).toBe(2)

    expect(response.body.data[0].name).toBe("Keyboard")
    expect(response.body.data[1].name).toBe("Mouse")

    expect(response.body.data[0].price).toBe("25000.00")
    expect(response.body.data[1].price).toBe("15000.00")

    expect(response.body.pagination.page).toBe(1)
    expect(response.body.pagination.limit).toBe(10)
    expect(response.body.pagination.total).toBe(2)
    expect(response.body.pagination.totalPages).toBe(1)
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

test("GET /products returns paginated products", async () => {
    await pool.query("INSERT INTO products (name,price) VALUES ($1,$2), ($3,$4), ($5,$6), ($7,$8),($9,$10) RETURNING *", ["Telefono", 10000, "Computadora", 15000, "Batidora", 20000, "Auto", 25000, "Moto", 22000])

    const response = await request(app).get("/products?page=2&limit=2");

    expect(response.statusCode).toBe(200)

    expect(response.body.data.length).toBe(2);

    expect(response.body.data[0].id).toBe(3);
    expect(response.body.data[1].id).toBe(4);

    expect(response.body.pagination.page).toBe(2);
    expect(response.body.pagination.limit).toBe(2);
    expect(response.body.pagination.total).toBe(5);
    expect(response.body.pagination.totalPages).toBe(3);
    expect(response.body.pagination.hasNextPage).toBe(true);
    expect(response.body.pagination.hasPreviousPage).toBe(true);

});

test.each([
    ["/products?page=0", "Invalid page"],
    ["/products?page=-2", "Invalid page"],
    ["/products?page=abc", "Invalid page"],
    ["/products?limit=0", "Invalid limit"],
    ["/products?limit=101", "Invalid limit"],
    ["/products?limit=abc", "Invalid limit"]
])("GET %s rejects invalid pagination", async (url, expectedError) => {
    const response = await request(app).get(url);

    expect(response.statusCode).toBe(400);

    expect(response.body.error).toBe(expectedError)
});

test("GET /products returns an empty page when page exceeds totalPages", async () => {
    await pool.query("INSERT INTO products (name,price) VALUES ($1,$2), ($3,$4), ($5,$6), ($7,$8),($9,$10) RETURNING *", ["Telefono", 10000, "Computadora", 15000, "Batidora", 20000, "Auto", 25000, "Moto", 22000])

    const response = await request(app).get("/products?page=10&limit=2");

    expect(response.statusCode).toBe(200);
    expect(response.body.data).toEqual([]);

    expect(response.body.pagination.page).toBe(10);
    expect(response.body.pagination.limit).toBe(2);
    expect(response.body.pagination.total).toBe(5);
    expect(response.body.pagination.totalPages).toBe(3);
    expect(response.body.pagination.hasNextPage).toBe(false);
    expect(response.body.pagination.hasPreviousPage).toBe(true);
});

test("GET /products returns empty pagination when no products exist", async () => {
    const response = await request(app).get("/products");

    expect(response.statusCode).toBe(200)

    expect(response.body.data).toEqual([]);

    expect(response.body.pagination.page).toBe(1);
    expect(response.body.pagination.limit).toBe(10);
    expect(response.body.pagination.total).toBe(0);
    expect(response.body.pagination.totalPages).toBe(0);
    expect(response.body.pagination.hasNextPage).toBe(false);
    expect(response.body.pagination.hasPreviousPage).toBe(false);
});

test("GET /products filters products by name", async () => {
    await pool.query("INSERT INTO products (name,price) VALUES ($1,$2), ($3,$4), ($5,$6), ($7,$8),($9,$10)", ["Keyboard", 10000, "Mouse", 15000, "Mechanical Keyboard", 20000, "Monitor", 25000, "Wireless Keypad", 22000])

    const response = await request(app).get("/products?search=key&page=1&limit=10")

    expect(response.statusCode).toBe(200)

    expect(response.body.data.length).toBe(3)

    expect(response.body.data[0].name).toBe("Keyboard")
    expect(response.body.data[1].name).toBe("Mechanical Keyboard")
    expect(response.body.data[2].name).toBe("Wireless Keypad")

    expect(response.body.pagination.page).toBe(1);
    expect(response.body.pagination.limit).toBe(10);
    expect(response.body.pagination.total).toBe(3);
    expect(response.body.pagination.totalPages).toBe(1);
    expect(response.body.pagination.hasNextPage).toBe(false);
    expect(response.body.pagination.hasPreviousPage).toBe(false);
});

test("GET /products returns empty results when search has no matches", async () => {

    await pool.query("INSERT INTO products(name , price) VALUES ($1, $2) , ($3, $4)", ["Keyboard", 35000, "Mouse", 4000])

    const response = await request(app).get("/products?search=tablet")

    expect(response.statusCode).toBe(200);
    expect(response.body.data).toEqual([]);
    expect(response.body.pagination.total).toBe(0);
    expect(response.body.pagination.totalPages).toBe(0);
    expect(response.body.pagination.hasNextPage).toBe(false);
    expect(response.body.pagination.hasPreviousPage).toBe(false);
});

test("GET /products performs case-insensitive search", async () => {
    await pool.query("INSERT INTO products (name,price) VALUES ($1,$2), ($3,$4), ($5,$6), ($7,$8)", ["Keyboard", 10000, "KEYBOARD GAMING", 15000, "Mechanical keyboard", 20000, "Mouse", 25000])

    const response = await request(app).get("/products?search=KEYBOARD")

    expect(response.statusCode).toBe(200);
    expect(response.body.data.length).toBe(3);
    expect(response.body.data[0].name).toBe("Keyboard")
    expect(response.body.data[1].name).toBe("KEYBOARD GAMING")
    expect(response.body.data[2].name).toBe("Mechanical keyboard")

    expect(response.body.pagination.total).toBe(3)
});

test("GET /products rejects invalid search parameter", async () => {
    const response = await request(app)
        .get("/products?search[]=keyboard");

    expect(response.statusCode).toBe(400);
    expect(response.body.error).toBe("Invalid search");
});

afterAll(async () => {
    await pool.end();
});
