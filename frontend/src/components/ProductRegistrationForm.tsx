import type { FormEvent } from "react";
import { useValidatedProductForm } from "../hook/useValidatedProductForm";
import { useState } from "react";
import type { ProductFormData } from "../validators/productFormValidator";
export const ProductRegistrationForm = () => {

    const [isSuccess, setIsSuccess] = useState(false);
    const {
        formData,
        errorsData,
        validateForm,
        resetForm,
        changeField,
    } = useValidatedProductForm()

    const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        const isValid = validateForm();

        setIsSuccess(isValid);
    };

    const handleFieldChange = (field: keyof ProductFormData, value: string) => {
        changeField(field, value);
        setIsSuccess(false);
    };

    const handleReset = () => {
        resetForm();
        setIsSuccess(false);
    };

    return (
        <div>
            <form onSubmit={handleSubmit}>
                <input type="text" value={formData.name} onChange={(event) => handleFieldChange("name", event.target.value)}
                    placeholder="Insert name"
                />
                {errorsData.name && (
                    <p> {errorsData.name}</p>
                )}

                <input type="text" value={formData.price} onChange={(event) => handleFieldChange("price", event.target.value)}
                    placeholder="Insert price"
                />

                {errorsData.price && (
                    <p>{errorsData.price}</p>
                )}

                <input type="text" value={formData.stock} onChange={(event) => handleFieldChange("stock", event.target.value)}
                    placeholder="Insert stock"
                />

                {errorsData.stock && (
                    <p>{errorsData.stock}</p>
                )}

                <button type="submit">Submit Product</button>

                { isSuccess && (
                    <p>Product validated successfully</p>
                )}
                <button type="button" onClick={handleReset}>Reset Form</button>
            </form>
        </div>
    );
};