import { useRef, useState } from "react";
import type { SubmitEvent } from "react";
import { createProduct } from "../services/productService";
import type { ProductFormProps } from "../types/product";

export const useProductForm = ({ onProductCreated }: ProductFormProps) => {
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

    const changeName = (value : string) => {
        setName(value)
    }

    const changePrice = (value : string) => {
        setPrice(value)
    }

    return {
        handleSubmit,
        changeName,
        changePrice,
        name,
        price,
        nameError,
        priceError,
        error,
        isSubmitting,
    }
}