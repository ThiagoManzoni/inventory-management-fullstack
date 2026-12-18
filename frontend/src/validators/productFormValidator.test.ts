
import { describe, expect, it } from "vitest";
import { validateProductForm } from "./productFormValidator";

describe("validateProductForm", () => {
    it("should accept valid product data", () => {
        const result = validateProductForm({
            name: "Keyboard",
            price: "150",
            stock: "10"
        });

        expect(result).toEqual({
            name: null,
            price: null,
            stock: null
        });
    });

    it("should require a product name", () => {
        const result = validateProductForm({
            name: "   ",
            price: "100",
            stock: "5"
        });

        expect(result.name).toBe("Product name is required");
    });

    it("should reject product names shorter than three characters", () => {
        const result = validateProductForm({
            name: "AB",
            price: "100",
            stock: "5"
        });

        expect(result.name).toBe(
            "Name must contain at least 3 characters"
        );
    });

    it("should accept names with external whitespace", () => {
        const result = validateProductForm({
            name: "  Mouse  ",
            price: "100",
            stock: "5"
        });

        expect(result.name).toBeNull();
    });

    it("should require a price", () => {
        const result = validateProductForm({
            name: "Mouse",
            price: "",
            stock: "5"
        });

        expect(result.price).toBe("Price is required");
    });

    it.each(["0", "-10", "abc", "Infinity", "NaN"])(
        "should reject invalid price %s",
        (price) => {
            const result = validateProductForm({
                name: "Mouse",
                price,
                stock: "5"
            });

            expect(result.price).toBe(
                "Price must be greater than zero"
            );
        }
    );

    it("should accept decimal prices", () => {
        const result = validateProductForm({
            name: "Mouse",
            price: "25.50",
            stock: "5"
        });

        expect(result.price).toBeNull();
    });

    it("should require stock", () => {
        const result = validateProductForm({
            name: "Mouse",
            price: "100",
            stock: ""
        });

        expect(result.stock).toBe("Stock is required");
    });

    it("should accept zero stock", () => {
        const result = validateProductForm({
            name: "Mouse",
            price: "100",
            stock: "0"
        });

        expect(result.stock).toBeNull();
    });

    it.each(["-1", "2.5", "abc", "Infinity", "9007199254740992"])(
        "should reject invalid stock %s",
        (stock) => {
            const result = validateProductForm({
                name: "Mouse",
                price: "100",
                stock
            });

            expect(result.stock).toBe(
                "Stock must be a non-negative integer"
            );
        }
    );

    it("should return errors for all invalid fields", () => {
        const result = validateProductForm({
            name: "",
            price: "-20",
            stock: "2.5"
        });

        expect(result).toEqual({
            name: "Product name is required",
            price: "Price must be greater than zero",
            stock: "Stock must be a non-negative integer"
        });
    });

    it("should preserve required-field error priority", () => {
        const result = validateProductForm({
            name: "  ",
            price: "  ",
            stock: "  "
        });

        expect(result).toEqual({
            name: "Product name is required",
            price: "Price is required",
            stock: "Stock is required"
        });
    });
});
