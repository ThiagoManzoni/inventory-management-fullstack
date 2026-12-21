import type { FormEvent } from "react";
import { useValidatedProductForm } from "../hook/useValidatedProductForm";
import type { ProductFormData } from "../validators/productFormValidator";
import { useAsyncSubmit } from "../hook/useAsyncSubmit";
import { createProduct } from "../services/productService";
import type { ProductFormProps } from "../types/product";
export const ProductRegistrationForm = ({onProductCreated} : ProductFormProps) => {

    const {
        formData,
        errorsData,
        validateForm,
        changeField,
        resetForm,
    } = useValidatedProductForm()

    const saveProduct = async (data: ProductFormData): Promise<void> => {
        
        const price = Number(data.price);
        const stock = Number(data.stock)

        const product = {
            name : data.name.trim(),
            price,
            stock,
        }

        await createProduct(product)

        onProductCreated()
    }

    const {
        isSuccess,
        isSubmitting,
        error,
        resetStatus,
        submit,
    } = useAsyncSubmit<ProductFormData>(saveProduct);

    const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        const isValid = validateForm();

        if (!isValid) return;

        await submit(formData);
    };

    const handleFieldChange = (field: keyof ProductFormData, value: string) => {
        changeField(field, value);
        resetStatus();
    };

    const handleReset = () => {
        resetStatus();
        resetForm();
    };


    return (
        <div>
            <form onSubmit={handleSubmit}>
                <input type="text" value={formData.name} disabled={isSubmitting} onChange={(event) => handleFieldChange("name", event.target.value)}
                    placeholder="Insert name"
                />
                {errorsData.name && (
                    <p> {errorsData.name}</p>
                )}

                <input type="text" value={formData.price} disabled={isSubmitting} onChange={(event) => handleFieldChange("price", event.target.value)}
                    placeholder="Insert price"
                />

                {errorsData.price && (
                    <p>{errorsData.price}</p>
                )}

                <input type="text" value={formData.stock} disabled={isSubmitting} onChange={(event) => handleFieldChange("stock", event.target.value)}
                    placeholder="Insert stock"
                />

                {errorsData.stock && (
                    <p>{errorsData.stock}</p>
                )}

                <button type="submit" disabled={isSubmitting} >{isSubmitting ? "Saving..." : "Submit Product"}</button>

                {isSuccess && (
                    <p>Product saved successfully</p>
                )}

                {error && (
                    <p>{error}</p>
                )}
                <button type="button" disabled={isSubmitting} onClick={handleReset}>Reset Form</button>
            </form>
        </div>
    );
};