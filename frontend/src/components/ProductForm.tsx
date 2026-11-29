
import { useRef, useState } from "react";
import type { SubmitEvent } from "react";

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

        submittingRef.current = true;
        setIsSubmitting(true);

        try {
            const response = await fetch("http://localhost:3001/products", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    name: name.trim(),
                    price: numericPrice
                })
            });

            if (!response.ok) {
                throw new Error("Failed to create product");
            }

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

                <button type="submit" disabled={isSubmitting}>
                    {isSubmitting ? "Creating product..." : "Create Product"}
                </button>

                {error && <p>{error}</p>}
            </form>
        </div>
    );
};
