
import type { SubmitEvent } from "react";
import { act, renderHook } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { createProduct } from "../services/productService";
import { useProductForm } from "./useProductForm";

vi.mock("../services/productService", () => ({
    createProduct: vi.fn()
}));

const createSubmitEvent = (): SubmitEvent<HTMLFormElement> => ({
    preventDefault: vi.fn()
} as unknown as SubmitEvent<HTMLFormElement>);

const createdProduct = {
    id: 1,
    name: "Keyboard",
    price: "25000.00"
};

describe("useProductForm", () => {
    beforeEach(() => {
        vi.resetAllMocks();
    });

    it("should initialize with empty fields", () => {
        const { result } = renderHook(() =>
            useProductForm({
                onProductCreated: vi.fn()
            })
        );

        expect(result.current.name).toBe("");
        expect(result.current.price).toBe("");
        expect(result.current.nameError).toBe("");
        expect(result.current.priceError).toBe("");
        expect(result.current.error).toBeNull();
        expect(result.current.isSubmitting).toBe(false);
    });

    it("should update name and price", () => {
        const { result } = renderHook(() =>
            useProductForm({
                onProductCreated: vi.fn()
            })
        );

        act(() => {
            result.current.changeName("Keyboard");
            result.current.changePrice("25000");
        });

        expect(result.current.name).toBe("Keyboard");
        expect(result.current.price).toBe("25000");
    });

    it("should reject an empty product name", async () => {
        const { result } = renderHook(() =>
            useProductForm({
                onProductCreated: vi.fn()
            })
        );

        act(() => {
            result.current.changeName("   ");
            result.current.changePrice("25000");
        });

        await act(async () => {
            await result.current.handleSubmit(
                createSubmitEvent()
            );
        });

        expect(result.current.nameError).toBe(
            "Product name is required"
        );

        expect(createProduct).not.toHaveBeenCalled();
    });

    it.each(["0", "-100", "", "Infinity"])(
        "should reject invalid price %s",
        async (invalidPrice) => {
            const { result } = renderHook(() =>
                useProductForm({
                    onProductCreated: vi.fn()
                })
            );

            act(() => {
                result.current.changeName("Keyboard");
                result.current.changePrice(invalidPrice);
            });

            await act(async () => {
                await result.current.handleSubmit(
                    createSubmitEvent()
                );
            });

            expect(result.current.priceError).toBe(
                "Price must be greater than zero"
            );

            expect(createProduct).not.toHaveBeenCalled();
            expect(result.current.isSubmitting).toBe(false);
        }
    );

    it("should display both validation errors", async () => {
        const { result } = renderHook(() =>
            useProductForm({
                onProductCreated: vi.fn()
            })
        );

        await act(async () => {
            await result.current.handleSubmit(
                createSubmitEvent()
            );
        });

        expect(result.current.nameError).toBe(
            "Product name is required"
        );

        expect(result.current.priceError).toBe(
            "Price must be greater than zero"
        );

        expect(createProduct).not.toHaveBeenCalled();
    });

    it("should create a product successfully", async () => {
        const onProductCreated = vi.fn();

        vi.mocked(createProduct).mockResolvedValue(
            createdProduct
        );

        const { result } = renderHook(() =>
            useProductForm({ onProductCreated })
        );

        act(() => {
            result.current.changeName("  Keyboard  ");
            result.current.changePrice("25000");
        });

        const event = createSubmitEvent();

        await act(async () => {
            await result.current.handleSubmit(event);
        });

        expect(event.preventDefault).toHaveBeenCalledTimes(1);

        expect(createProduct).toHaveBeenCalledWith({
            name: "Keyboard",
            price: 25000
        });

        expect(onProductCreated).toHaveBeenCalledTimes(1);
        expect(result.current.name).toBe("");
        expect(result.current.price).toBe("");
        expect(result.current.error).toBeNull();
        expect(result.current.isSubmitting).toBe(false);
    });

    it("should preserve values when the API fails", async () => {
        const onProductCreated = vi.fn();

        vi.mocked(createProduct).mockRejectedValue(
            new Error("Server error")
        );

        const { result } = renderHook(() =>
            useProductForm({ onProductCreated })
        );

        act(() => {
            result.current.changeName("Keyboard");
            result.current.changePrice("25000");
        });

        await act(async () => {
            await result.current.handleSubmit(
                createSubmitEvent()
            );
        });

        expect(result.current.error).toBe("Server error");
        expect(result.current.name).toBe("Keyboard");
        expect(result.current.price).toBe("25000");
        expect(result.current.isSubmitting).toBe(false);
        expect(onProductCreated).not.toHaveBeenCalled();
    });

    it("should handle unexpected errors", async () => {
        vi.mocked(createProduct).mockRejectedValue(
            "Unknown failure"
        );

        const { result } = renderHook(() =>
            useProductForm({
                onProductCreated: vi.fn()
            })
        );

        act(() => {
            result.current.changeName("Keyboard");
            result.current.changePrice("25000");
        });

        await act(async () => {
            await result.current.handleSubmit(
                createSubmitEvent()
            );
        });

        expect(result.current.error).toBe(
            "An unexpected error occurred"
        );
    });

    it("should prevent duplicate submissions", async () => {
        const onProductCreated = vi.fn();

        let resolveCreate!: (
            product: typeof createdProduct
        ) => void;

        vi.mocked(createProduct).mockImplementation(
            () =>
                new Promise((resolve) => {
                    resolveCreate = resolve;
                })
        );

        const { result } = renderHook(() =>
            useProductForm({ onProductCreated })
        );

        act(() => {
            result.current.changeName("Keyboard");
            result.current.changePrice("25000");
        });

        let firstSubmission!: Promise<void>;

        act(() => {
            firstSubmission = result.current.handleSubmit(
                createSubmitEvent()
            );
        });

        expect(result.current.isSubmitting).toBe(true);

        await act(async () => {
            await result.current.handleSubmit(
                createSubmitEvent()
            );
        });

        expect(createProduct).toHaveBeenCalledTimes(1);

        await act(async () => {
            resolveCreate(createdProduct);
            await firstSubmission;
        });

        expect(onProductCreated).toHaveBeenCalledTimes(1);
        expect(result.current.isSubmitting).toBe(false);
    });
});
