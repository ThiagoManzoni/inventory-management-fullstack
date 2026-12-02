import type { ProductsResponse, CreateProductInput, Product } from "../types/product";

export const deleteProduct = async (productId: number): Promise<void> => {
    const response = await fetch(
        `http://localhost:3001/products/${productId}`,
        {
            method: "DELETE"
        }
    );

    if (!response.ok) {
        throw new Error("Failed to delete product");
    }
};

export const getProducts = async (search: string, page: number, limit: number, signal: AbortSignal): Promise<ProductsResponse> => {

    const response = await fetch(`http://localhost:3001/products?search=${encodeURIComponent(search)}&page=${page}&limit=${limit}`, {
        signal
    })

    if (!response.ok) {
        throw new Error("Failed to get products")
    }

    const result: ProductsResponse = await response.json();

    return result
}

export const createProduct = async (data: CreateProductInput): Promise<Product> => {

    const response = await fetch("http://localhost:3001/products", {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(data)
    });

    if (!response.ok) {
        throw new Error("Failed to create product");
    }

    return await response.json()
}

export const updateProduct = async (productId: number, price: number): Promise<Product> => {

    const response = await fetch(`http://localhost:3001/products/${productId}`, {
        method: "PATCH",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({
            price: price,
        })
    })

    if (!response.ok) {
        throw new Error("Failed to update product");
    }

    return await response.json();
} 