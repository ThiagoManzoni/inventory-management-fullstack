
import { act, renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { useValidatedProductForm } from "./useValidatedProductForm";

describe("useValidatedProductForm", () => {
    it("should initialize with empty fields", () => {
        const { result } = renderHook(() => useValidatedProductForm());

        expect(result.current.formData).toEqual({
            name: "",
            price: "",
            stock: ""
        });
    });

    it("should initialize without errors", () => {
        const { result } = renderHook(() => useValidatedProductForm());

        expect(result.current.errorsData).toEqual({
            name: null,
            price: null,
            stock: null
        });
    });

    it("should update a single field", () => {
        const { result } = renderHook(() => useValidatedProductForm());

        act(() => {
            result.current.changeField("name", "Keyboard");
        });

        expect(result.current.formData).toEqual({
            name: "Keyboard",
            price: "",
            stock: ""
        });
    });

    it("should update all fields independently", () => {
        const { result } = renderHook(() => useValidatedProductForm());

        act(() => {
            result.current.changeField("name", "Mouse");
            result.current.changeField("price", "100");
            result.current.changeField("stock", "5");
        });

        expect(result.current.formData).toEqual({
            name: "Mouse",
            price: "100",
            stock: "5"
        });
    });

    it("should reject an empty form", () => {
        const { result } = renderHook(() => useValidatedProductForm());

        let isValid = true;

        act(() => {
            isValid = result.current.validateForm();
        });

        expect(isValid).toBe(false);

        expect(result.current.errorsData).toEqual({
            name: "Product name is required",
            price: "Price is required",
            stock: "Stock is required"
        });
    });

    it("should accept valid form data", () => {
        const { result } = renderHook(() => useValidatedProductForm());

        act(() => {
            result.current.changeField("name", "Monitor");
            result.current.changeField("price", "250");
            result.current.changeField("stock", "10");
        });

        let isValid = false;

        act(() => {
            isValid = result.current.validateForm();
        });

        expect(isValid).toBe(true);

        expect(result.current.errorsData).toEqual({
            name: null,
            price: null,
            stock: null
        });
    });

    it("should preserve errors for individual fields", () => {
        const { result } = renderHook(() => useValidatedProductForm());

        act(() => {
            result.current.changeField("name", "Mouse");
            result.current.changeField("price", "-5");
            result.current.changeField("stock", "2.5");
        });

        act(() => {
            result.current.validateForm();
        });

        expect(result.current.errorsData).toEqual({
            name: null,
            price: "Price must be greater than zero",
            stock: "Stock must be a non-negative integer"
        });
    });

    it("should clear previous errors after successful validation", () => {
        const { result } = renderHook(() => useValidatedProductForm());

        act(() => {
            result.current.validateForm();
        });

        act(() => {
            result.current.changeField("name", "Keyboard");
            result.current.changeField("price", "150");
            result.current.changeField("stock", "3");
        });

        act(() => {
            result.current.validateForm();
        });

        expect(result.current.errorsData).toEqual({
            name: null,
            price: null,
            stock: null
        });
    });

    it("should reset form fields", () => {
        const { result } = renderHook(() => useValidatedProductForm());

        act(() => {
            result.current.changeField("name", "Laptop");
            result.current.changeField("price", "1000");
            result.current.changeField("stock", "8");
        });

        act(() => {
            result.current.resetForm();
        });

        expect(result.current.formData).toEqual({
            name: "",
            price: "",
            stock: ""
        });
    });

    it("should reset validation errors", () => {
        const { result } = renderHook(() => useValidatedProductForm());

        act(() => {
            result.current.validateForm();
        });

        act(() => {
            result.current.resetForm();
        });

        expect(result.current.errorsData).toEqual({
            name: null,
            price: null,
            stock: null
        });
    });
});
