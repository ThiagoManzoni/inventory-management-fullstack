import { test, expect } from "vitest";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);

const productValidator = require("../../src/validators/productValidator");

test("validatePrice accepts a valid price", () => {

    expect(() => productValidator.validatePrice(25000)).not.toThrow();
})

test.each([
    [-100],
    [0],
])("validatePrice rejects invalid price %s", (price) => {

    expect(() => productValidator.validatePrice(price)).toThrow("Invalid price")
})

test("validateName accepts a valid name", () => {
    expect(() => productValidator.validateName("Keyboard")).not.toThrow()
})

test("validateName rejects invalid name", () => {
    expect(() => productValidator.validateName("")).toThrow("Invalid name")
})

test("validateId accepts a valid id", () => {
    expect(() => productValidator.validateId(5)).not.toThrow()
})

test("validateId rejects invalid id", () => {
    expect(() => productValidator.validateId(-2)).toThrow("Invalid id")
})

test("validatePrice throws AppError with status 400", () => {
    expect.assertions(3);

    try {
        productValidator.validatePrice(-100);
    } catch (error) {
        expect(error.message).toBe("Invalid price");
        expect(error.statusCode).toBe(400);
        expect(error.isOperational).toBe(true);
    }
});

test("validateProduct accepts an existing product", () => {
    const product = {
        id: 1,
        name: "Keyboard",
        price: 25000
    };

    expect(() => productValidator.validateProduct(product)).not.toThrow()
});

test("validateProduct rejects a missing product", () => {
    
    expect.assertions(3)
    try {
        
        productValidator.validateProduct(undefined);

    } catch (error) {

        expect(error.message).toBe("Product not found");
        expect(error.statusCode).toBe(404);
        expect(error.isOperational).toBe(true);
    }
});

test.each([
    [null],
    [undefined],
    ["25000"],
    [NaN],
    [Infinity]
])("validatePrice rejects edge case %s", (price) => {
    expect(() => productValidator.validatePrice(price)).toThrow("Invalid price")
});

test.each([
    [null],
    [undefined],
    [123],
    ["   "]
])("validateName rejects edge case %s", (name) => {
    expect(() => productValidator.validateName(name)).toThrow("Invalid name")
});

test.each([
    [null],
    [undefined],
    ["5"],
    [1.5],
    [NaN]
])("validateId rejects edge case %s", (id) => {
    expect(() => productValidator.validateId(id)).toThrow("Invalid id")
});