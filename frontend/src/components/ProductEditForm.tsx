import { useState } from "react";
import type { Product } from "../types/product";
import type { SubmitEvent } from "react";
import { updateProduct } from "../services/productService";
import { ErrorMessage } from "../components/ErrorMessage";
import { Button } from "../components/Button";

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

            const updatedProduct: Product = await updateProduct(product.id, numericPrice)

            console.log(updatedProduct.price)
            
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

    }

    return (
        <div>
            <form onSubmit={handleSubmit}>

                <h2>{product.name}</h2>
                <input type="text" value={newPrice} onChange={(event) => setNewPrice(event.target.value)} />

                {priceError && (<p>{priceError}</p>)}
                <Button type="submit" disabled = {isSubmitting} isLoading = {isSubmitting} label="Save Changes" loadingLabel="Saving..."></Button>
            </form>

            {error && (<ErrorMessage message = {error}></ErrorMessage>)}
        </div>
    );
};