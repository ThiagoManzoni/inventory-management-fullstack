
import { useRef, useState } from "react";
import type { SubmitEvent } from "react";
import { createProduct } from "../services/productService";
import { ErrorMessage } from "./ErrorMessage";
import { Button } from "../components/Button";

export type ProductFormProps = {
    onProductCreated: () => void;
};

export const ProductForm = ({ onProductCreated }: ProductFormProps) => {
    const [name, setName] = useState("");
    const [price, setPrice] = useState("");
    const [nameError, setNameError] = useState("");
    const [priceError, setPriceError] = useState("");
    const [error, setError] = useState<string | null>(null);
    const [isSubmitting, setIsSubmitting] = useState(false);

    const submittingRef = useRef(false);

    const handleSubmit = async (event: SubmitEvent<HTMLFormElement>) => {
        event.preventDefault();

        if (submittingRef.current) {
            return;
        }

        setNameError("");
        setPriceError("");
        setError(null);

        let isInvalid = false;
        const numericPrice = Number(price);

        if (name.trim() === "") {
            setNameError("Product name is required");
            isInvalid = true;
        }

        if (!Number.isFinite(numericPrice) || numericPrice <= 0) {
            setPriceError("Price must be greater than zero");
            isInvalid = true;
        }

        if (isInvalid) {
            return;
        }

        const product = {
            name: name.trim(),
            price: numericPrice,
        }

        submittingRef.current = true;
        setIsSubmitting(true);

        try {

            await createProduct(product);

            setName("");
            setPrice("");
            onProductCreated();
        } catch (error) {
            setError(
                error instanceof Error
                    ? error.message
                    : "An unexpected error occurred"
            );
        } finally {
            submittingRef.current = false;
            setIsSubmitting(false);
        }
    };

    return (
        <div>
            <form onSubmit={handleSubmit}>
                <div>
                    <input
                        type="text"
                        value={name}
                        onChange={(event) => setName(event.target.value)}
                        placeholder="Product name"
                    />
                    {nameError && <p>{nameError}</p>}
                </div>

                <div>
                    <input
                        type="number"
                        value={price}
                        onChange={(event) => setPrice(event.target.value)}
                        placeholder="Product price"
                    />
                    {priceError && <p>{priceError}</p>}
                </div>

                <Button type = "submit" disabled = {isSubmitting} isLoading = {isSubmitting} label = "Create Product" loadingLabel = "Creating product..."></Button>

                {error && <ErrorMessage message={error}></ErrorMessage>}
            </form>
        </div>
    );
};
