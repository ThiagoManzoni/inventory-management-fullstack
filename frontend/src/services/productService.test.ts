
import { afterEach, describe, expect, it, vi } from "vitest";
import {
    createProduct,
    deleteProduct,
    getProducts,
    updateProduct
} from "./productService";
import type {
    CreateProductInput,
    Product,
    ProductsResponse
} from "../types/product";

afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
});

describe("getProducts", () => {
    const mockResponse: ProductsResponse = {
        data: [
            {
                id: 1,
                name: "Keyboard",
                price: "25000.00"
            },
            {
                id: 2,
                name: "Mouse",
                price: "15000.00"
            }
        ],
        pagination: {
            page: 1,
            limit: 2,
            total: 2,
            totalPages: 1,
            hasNextPage: false,
            hasPreviousPage: false
        }
    };

    it("should return products successfully", async () => {
        const fetchMock = vi.fn().mockResolvedValue({
            ok: true,
            json: vi.fn().mockResolvedValue(mockResponse)
        });

        vi.stubGlobal("fetch", fetchMock);

        const controller = new AbortController();

        const result = await getProducts(
            "",
            1,
            2,
            controller.signal
        );

        expect(result).toEqual(mockResponse);

        expect(fetchMock).toHaveBeenCalledWith(
            "http://localhost:3001/products?search=&page=1&limit=2",
            {
                signal: controller.signal
            }
        );

        expect(fetchMock).toHaveBeenCalledTimes(1);
    });

    it("should encode search parameters correctly", async () => {
        const fetchMock = vi.fn().mockResolvedValue({
            ok: true,
            json: vi.fn().mockResolvedValue(mockResponse)
        });

        vi.stubGlobal("fetch", fetchMock);

        const controller = new AbortController();

        await getProducts(
            "Gaming Keyboard",
            2,
            5,
            controller.signal
        );

        expect(fetchMock).toHaveBeenCalledWith(
            "http://localhost:3001/products?search=Gaming%20Keyboard&page=2&limit=5",
            {
                signal: controller.signal
            }
        );
    });

    it("should reject when the server returns 400", async () => {
        const fetchMock = vi.fn().mockResolvedValue({
            ok: false,
            status: 400
        });

        vi.stubGlobal("fetch", fetchMock);

        const controller = new AbortController();

        await expect(
            getProducts("", 0, 2, controller.signal)
        ).rejects.toThrow("Failed to get products");
    });

    it("should reject when the server returns 500", async () => {
        const fetchMock = vi.fn().mockResolvedValue({
            ok: false,
            status: 500
        });

        vi.stubGlobal("fetch", fetchMock);

        const controller = new AbortController();

        await expect(
            getProducts("", 1, 2, controller.signal)
        ).rejects.toThrow("Failed to get products");
    });

    it("should propagate network errors", async () => {
        const fetchMock = vi.fn().mockRejectedValue(
            new TypeError("Failed to fetch")
        );

        vi.stubGlobal("fetch", fetchMock);

        const controller = new AbortController();

        await expect(
            getProducts("", 1, 2, controller.signal)
        ).rejects.toThrow("Failed to fetch");
    });

    it("should propagate request cancellation", async () => {
        const fetchMock = vi.fn().mockRejectedValue(
            new DOMException("The operation was aborted", "AbortError")
        );

        vi.stubGlobal("fetch", fetchMock);

        const controller = new AbortController();

        await expect(
            getProducts("", 1, 2, controller.signal)
        ).rejects.toMatchObject({
            name: "AbortError"
        });
    });
});

describe("createProduct", () => {
    const input: CreateProductInput = {
        name: "Monitor",
        price: 120000
    };

    const createdProduct: Product = {
        id: 3,
        name: "Monitor",
        price: "120000.00"
    };

    it("should create a product successfully", async () => {
        const fetchMock = vi.fn().mockResolvedValue({
            ok: true,
            status: 201,
            json: vi.fn().mockResolvedValue(createdProduct)
        });

        vi.stubGlobal("fetch", fetchMock);

        const result = await createProduct(input);

        expect(result).toEqual(createdProduct);

        expect(fetchMock).toHaveBeenCalledWith(
            "http://localhost:3001/products",
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(input)
            }
        );

        expect(fetchMock).toHaveBeenCalledTimes(1);
    });

    it("should return the product with a generated ID", async () => {
        const fetchMock = vi.fn().mockResolvedValue({
            ok: true,
            status: 201,
            json: vi.fn().mockResolvedValue(createdProduct)
        });

        vi.stubGlobal("fetch", fetchMock);

        const result = await createProduct(input);

        expect(result.id).toBe(3);
        expect(result.name).toBe("Monitor");
        expect(result.price).toBe("120000.00");
    });

    it("should reject when the server returns 400", async () => {
        const fetchMock = vi.fn().mockResolvedValue({
            ok: false,
            status: 400
        });

        vi.stubGlobal("fetch", fetchMock);

        await expect(
            createProduct({
                name: "",
                price: -100
            })
        ).rejects.toThrow("Failed to create product");
    });

    it("should reject when the server returns 500", async () => {
        const fetchMock = vi.fn().mockResolvedValue({
            ok: false,
            status: 500
        });

        vi.stubGlobal("fetch", fetchMock);

        await expect(
            createProduct(input)
        ).rejects.toThrow("Failed to create product");
    });

    it("should propagate network errors", async () => {
        const fetchMock = vi.fn().mockRejectedValue(
            new TypeError("Failed to fetch")
        );

        vi.stubGlobal("fetch", fetchMock);

        await expect(
            createProduct(input)
        ).rejects.toThrow("Failed to fetch");
    });
});

describe("updateProduct", () => {
    const updatedProduct: Product = {
        id: 1,
        name: "Keyboard",
        price: "30000.00"
    };

    it("should update a product successfully", async () => {
        const fetchMock = vi.fn().mockResolvedValue({
            ok: true,
            status: 200,
            json: vi.fn().mockResolvedValue(updatedProduct)
        });

        vi.stubGlobal("fetch", fetchMock);

        const result = await updateProduct(1, 30000);

        expect(result).toEqual(updatedProduct);

        expect(fetchMock).toHaveBeenCalledWith(
            "http://localhost:3001/products/1",
            {
                method: "PATCH",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    price: 30000
                })
            }
        );

        expect(fetchMock).toHaveBeenCalledTimes(1);
    });

    it("should return the updated price as a string", async () => {
        const fetchMock = vi.fn().mockResolvedValue({
            ok: true,
            json: vi.fn().mockResolvedValue(updatedProduct)
        });

        vi.stubGlobal("fetch", fetchMock);

        const result = await updateProduct(1, 30000);

        expect(result.price).toBe("30000.00");
        expect(typeof result.price).toBe("string");
    });

    it("should reject when the server returns 400", async () => {
        const fetchMock = vi.fn().mockResolvedValue({
            ok: false,
            status: 400
        });

        vi.stubGlobal("fetch", fetchMock);

        await expect(
            updateProduct(1, -100)
        ).rejects.toThrow("Failed to update product");
    });

    it("should reject when the product does not exist", async () => {
        const fetchMock = vi.fn().mockResolvedValue({
            ok: false,
            status: 404
        });

        vi.stubGlobal("fetch", fetchMock);

        await expect(
            updateProduct(999, 30000)
        ).rejects.toThrow("Failed to update product");
    });

    it("should reject when the server returns 500", async () => {
        const fetchMock = vi.fn().mockResolvedValue({
            ok: false,
            status: 500
        });

        vi.stubGlobal("fetch", fetchMock);

        await expect(
            updateProduct(1, 30000)
        ).rejects.toThrow("Failed to update product");
    });

    it("should propagate network errors", async () => {
        const fetchMock = vi.fn().mockRejectedValue(
            new TypeError("Failed to fetch")
        );

        vi.stubGlobal("fetch", fetchMock);

        await expect(
            updateProduct(1, 30000)
        ).rejects.toThrow("Failed to fetch");
    });
});

describe("deleteProduct", () => {
    it("should delete a product successfully", async () => {
        const fetchMock = vi.fn().mockResolvedValue({
            ok: true,
            status: 204
        });

        vi.stubGlobal("fetch", fetchMock);

        await expect(deleteProduct(5)).resolves.toBeUndefined();

        expect(fetchMock).toHaveBeenCalledWith(
            "http://localhost:3001/products/5",
            {
                method: "DELETE"
            }
        );

        expect(fetchMock).toHaveBeenCalledTimes(1);
    });

    it("should not attempt to parse an empty response", async () => {
        const jsonMock = vi.fn();

        const fetchMock = vi.fn().mockResolvedValue({
            ok: true,
            status: 204,
            json: jsonMock
        });

        vi.stubGlobal("fetch", fetchMock);

        await deleteProduct(5);

        expect(jsonMock).not.toHaveBeenCalled();
    });

    it("should reject when the product does not exist", async () => {
        const fetchMock = vi.fn().mockResolvedValue({
            ok: false,
            status: 404
        });

        vi.stubGlobal("fetch", fetchMock);

        await expect(
            deleteProduct(999)
        ).rejects.toThrow("Failed to delete product");

        expect(fetchMock).toHaveBeenCalledWith(
            "http://localhost:3001/products/999",
            {
                method: "DELETE"
            }
        );
    });

    it("should reject when the server returns 400", async () => {
        const fetchMock = vi.fn().mockResolvedValue({
            ok: false,
            status: 400
        });

        vi.stubGlobal("fetch", fetchMock);

        await expect(
            deleteProduct(-1)
        ).rejects.toThrow("Failed to delete product");
    });

    it("should reject when the server returns 500", async () => {
        const fetchMock = vi.fn().mockResolvedValue({
            ok: false,
            status: 500
        });

        vi.stubGlobal("fetch", fetchMock);

        await expect(
            deleteProduct(5)
        ).rejects.toThrow("Failed to delete product");
    });

    it("should propagate network errors", async () => {
        const fetchMock = vi.fn().mockRejectedValue(
            new TypeError("Failed to fetch")
        );

        vi.stubGlobal("fetch", fetchMock);

        await expect(
            deleteProduct(5)
        ).rejects.toThrow("Failed to fetch");
    });
});
