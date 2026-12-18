import type { ProductFormData, ProductFormErrors } from "../validators/productFormValidator";
import { useState } from "react";
import { validateProductForm } from "../validators/productFormValidator";

type FieldName = keyof ProductFormData;

export const useValidatedProductForm = () => {

    const [formData, setFormData] = useState<ProductFormData>({
        name: "",
        price: "",
        stock: ""
    });

    const [errorsData, setErrorsData] = useState<ProductFormErrors>({
        name: null,
        price: null,
        stock: null,
    });

    const changeField = (field: FieldName, value: string) => {
        setFormData(previous => ({
            ...previous,
            [field]: value
        }))
    }

    const validateForm = () => {

        const validateProduct = validateProductForm(formData)

        setErrorsData(validateProduct);

        return Object.values(validateProduct).every(
            error => error === null
        );
    }

    const resetForm = () => {
        setFormData({
            name: "",
            price: "",
            stock: "",
        })

        setErrorsData({
            name: null,
            price: null,
            stock: null
        });
    }

    return {
        formData,
        errorsData,
        validateForm,
        resetForm,
        changeField,
    }

}