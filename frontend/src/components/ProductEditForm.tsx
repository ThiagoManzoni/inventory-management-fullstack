import { useState } from "react";
import type { Product } from "../types/product";
import type { SubmitEvent } from "react";

type ProductEditFormProps = {
    product: Product;
    onProductUpdated: () => void;
};

export const ProductEditForm = ({ product, onProductUpdated }: ProductEditFormProps) => {

    const [newPrice, setNewPrice] = useState<string>(product.price);
    const [priceError, setPriceError] = useState("");
    const [error, setError] = useState<string | null>(null);
    const [isSubmitting, setIsSubmitting] = useState(false);

    const handleSubmit = async (event: SubmitEvent<HTMLFormElement>) => {
        event.preventDefault();

        setPriceError("");
        setError(null);

        const numericPrice = Number(newPrice);

        if (!Number.isFinite(numericPrice) || numericPrice <= 0) {
            setPriceError("Price must be greater than zero")
            return;
        }

        setIsSubmitting(true)

        try {

            const response = await fetch(`http://localhost:3001/products/${product.id}`, {
                method: "PATCH",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    price: numericPrice,
                })
            })

            if (!response.ok) {
                throw new Error("Failed to update product");
            }

            const updatedProduct: Product = await response.json();

            console.log(updatedProduct.price);

            onProductUpdated();

        } catch (error) {
            setError(
                error instanceof Error
                    ? error.message
                    : "An unexpected error occurred"
            );

        } finally {
            setIsSubmitting(false)
        }

        console.log(product.id);
        console.log(numericPrice)

    }

    return (
        <div>
            <form onSubmit={handleSubmit}>

                <h2>{product.name}</h2>
                <input type="text" value={newPrice} onChange={(event) => setNewPrice(event.target.value)} />

                {priceError && (<p>{priceError}</p>)}
                <button type="submit" disabled={isSubmitting}>{isSubmitting ? "Saving..." : "Save Changes"}</button>
            </form>

            {error && (<p>{error}</p>)}
        </div>
    );
};