import { useState, useRef } from "react";
import { updateProduct } from "../services/productService";
import type { SubmitEvent } from "react";
import type { ProductEditFormProps } from "../types/product";

export const useProductEditForm = ({ product, onProductUpdated }: ProductEditFormProps) => {

    const [newPrice, setNewPrice] = useState<string>(product.price);
    const [priceError, setPriceError] = useState("");
    const [error, setError] = useState<string | null>(null);
    const [isSubmitting, setIsSubmitting] = useState(false);

    const submittingRef = useRef(false);

    const handleSubmit = async (event: SubmitEvent<HTMLFormElement>) => {
        event.preventDefault();

        if (submittingRef.current) {
            return;
        }

        setPriceError("");
        setError(null);

        const numericPrice = Number(newPrice);

        if (!Number.isFinite(numericPrice) || numericPrice <= 0) {
            setPriceError("Price must be greater than zero")
            return;
        }

        submittingRef.current = true;
        setIsSubmitting(true)

        try {

            await updateProduct(product.id, numericPrice)


            onProductUpdated();

        } catch (error) {
            setError(
                error instanceof Error
                    ? error.message
                    : "An unexpected error occurred"
            );

        } finally {
            submittingRef.current = false;
            setIsSubmitting(false)
        }

    }

    const changeNewPrice = (value: string) => {
        setNewPrice(value)
    }

    return {
        handleSubmit,
        changeNewPrice,
        newPrice,
        priceError,
        error,
        isSubmitting,
    }
}
