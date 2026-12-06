
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
    createProduct,
    deleteProduct,
    getProducts,
    updateProduct
} from "./productService";

const fetchMock = vi.fn();

const createErrorResponse = (body: unknown): Response => {
    return {
        ok: false,
        status: 400,
        json: vi.fn().mockResolvedValue(body)
    } as unknown as Response;
};

const createInvalidJsonResponse = (): Response => {
    return {
        ok: false,
        status: 500,
        json: vi.fn().mockRejectedValue(
            new SyntaxError("Unexpected token")
        )
    } as unknown as Response;
};

const operations = [
    {
        name: "getProducts",
        execute: () =>
            getProducts("", 1, 2, new AbortController().signal),
        fallbackMessage: "Failed to get products"
    },
    {
        name: "createProduct",
        execute: () =>
            createProduct({
                name: "Keyboard",
                price: 25000
            }),
        fallbackMessage: "Failed to create product"
    },
    {
        name: "updateProduct",
        execute: () => updateProduct(1, 30000),
        fallbackMessage: "Failed to update product"
    },
    {
        name: "deleteProduct",
        execute: () => deleteProduct(1),
        fallbackMessage: "Failed to delete product"
    }
];

describe("Product service HTTP error handling", () => {
    beforeEach(() => {
        fetchMock.mockReset();
        vi.stubGlobal("fetch", fetchMock);
    });

    afterEach(() => {
        vi.unstubAllGlobals();
    });

    describe.each(operations)("$name", ({ execute, fallbackMessage }) => {
        it("should use the API error message", async () => {
            fetchMock.mockResolvedValue(
                createErrorResponse({
                    error: "Product not found"
                })
            );

            await expect(execute()).rejects.toThrow(
                "Product not found"
            );
        });

        it("should use the fallback when the error field is missing", async () => {
            fetchMock.mockResolvedValue(
                createErrorResponse({
                    message: "Unexpected failure"
                })
            );

            await expect(execute()).rejects.toThrow(
                fallbackMessage
            );
        });

        it("should use the fallback when the error is not a string", async () => {
            fetchMock.mockResolvedValue(
                createErrorResponse({
                    error: 500
                })
            );

            await expect(execute()).rejects.toThrow(
                fallbackMessage
            );
        });

        it("should use the fallback when the error is empty", async () => {
            fetchMock.mockResolvedValue(
                createErrorResponse({
                    error: "   "
                })
            );

            await expect(execute()).rejects.toThrow(
                fallbackMessage
            );
        });

        it("should handle invalid JSON responses", async () => {
            fetchMock.mockResolvedValue(
                createInvalidJsonResponse()
            );

            await expect(execute()).rejects.toThrow(
                fallbackMessage
            );
        });
    });

    it("should propagate network errors", async () => {
        fetchMock.mockRejectedValue(
            new TypeError("Failed to fetch")
        );

        await expect(
            createProduct({
                name: "Keyboard",
                price: 25000
            })
        ).rejects.toThrow("Failed to fetch");
    });
});
