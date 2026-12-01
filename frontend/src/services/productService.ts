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