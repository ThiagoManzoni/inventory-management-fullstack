
import type { SubmitEvent } from "react";
import { act, renderHook } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { updateProduct } from "../services/productService";
import type { Product } from "../types/product";
import { useProductEditForm } from "./useProductEditForm";

vi.mock("../services/productService", () => ({
    updateProduct: vi.fn()
}));

const mockProduct: Product = {
    id: 1,
    name: "Keyboard",
    price: "25000.00"
};

const updatedProduct: Product = {
    ...mockProduct,
    price: "30000.00"
};

const createSubmitEvent = (): SubmitEvent<HTMLFormElement> => {
    return {
        preventDefault: vi.fn()
    } as unknown as SubmitEvent<HTMLFormElement>;
};

describe("useProductEditForm", () => {
    beforeEach(() => {
        vi.resetAllMocks();
    });

    it("should initialize with the product price", () => {
        const onProductUpdated = vi.fn();

        const { result } = renderHook(() =>
            useProductEditForm({
                product: mockProduct,
                onProductUpdated
            })
        );

        expect(result.current.newPrice).toBe("25000.00");
        expect(result.current.priceError).toBe("");
        expect(result.current.error).toBeNull();
        expect(result.current.isSubmitting).toBe(false);
    });

    it("should update the price value", () => {
        const { result } = renderHook(() =>
            useProductEditForm({
                product: mockProduct,
                onProductUpdated: vi.fn()
            })
        );

        act(() => {
            result.current.changeNewPrice("30000");
        });

        expect(result.current.newPrice).toBe("30000");
    });

    it.each(["0", "-100", "", "Infinity"])(
        "should reject invalid price %s",
        async (invalidPrice) => {
            const onProductUpdated = vi.fn();

            const { result } = renderHook(() =>
                useProductEditForm({
                    product: mockProduct,
                    onProductUpdated
                })
            );

            act(() => {
                result.current.changeNewPrice(invalidPrice);
            });

            await act(async () => {
                await result.current.handleSubmit(
                    createSubmitEvent()
                );
            });

            expect(result.current.priceError).toBe(
                "Price must be greater than zero"
            );

            expect(result.current.isSubmitting).toBe(false);
            expect(updateProduct).not.toHaveBeenCalled();
            expect(onProductUpdated).not.toHaveBeenCalled();
        }
    );

    it("should update the product successfully", async () => {
        const onProductUpdated = vi.fn();

        vi.mocked(updateProduct).mockResolvedValue(updatedProduct);

        const { result } = renderHook(() =>
            useProductEditForm({
                product: mockProduct,
                onProductUpdated
            })
        );

        act(() => {
            result.current.changeNewPrice("30000");
        });

        const event = createSubmitEvent();

        await act(async () => {
            await result.current.handleSubmit(event);
        });

        expect(event.preventDefault).toHaveBeenCalledTimes(1);

        expect(updateProduct).toHaveBeenCalledWith(
            1,
            30000
        );

        expect(onProductUpdated).toHaveBeenCalledTimes(1);
        expect(result.current.error).toBeNull();
        expect(result.current.priceError).toBe("");
        expect(result.current.isSubmitting).toBe(false);
    });

    it("should handle API errors", async () => {
        const onProductUpdated = vi.fn();

        vi.mocked(updateProduct).mockRejectedValue(
            new Error("Product not found")
        );

        const { result } = renderHook(() =>
            useProductEditForm({
                product: mockProduct,
                onProductUpdated
            })
        );

        await act(async () => {
            await result.current.handleSubmit(
                createSubmitEvent()
            );
        });

        expect(result.current.error).toBe("Product not found");
        expect(result.current.isSubmitting).toBe(false);
        expect(onProductUpdated).not.toHaveBeenCalled();
    });

    it("should handle unexpected errors", async () => {
        vi.mocked(updateProduct).mockRejectedValue(
            "Unexpected failure"
        );

        const { result } = renderHook(() =>
            useProductEditForm({
                product: mockProduct,
                onProductUpdated: vi.fn()
            })
        );

        await act(async () => {
            await result.current.handleSubmit(
                createSubmitEvent()
            );
        });

        expect(result.current.error).toBe(
            "An unexpected error occurred"
        );

        expect(result.current.isSubmitting).toBe(false);
    });

    it("should prevent duplicate submissions", async () => {
        const onProductUpdated = vi.fn();

        let resolveUpdate!: (product: Product) => void;

        vi.mocked(updateProduct).mockImplementation(
            () =>
                new Promise<Product>((resolve) => {
                    resolveUpdate = resolve;
                })
        );

        const { result } = renderHook(() =>
            useProductEditForm({
                product: mockProduct,
                onProductUpdated
            })
        );

        const firstEvent = createSubmitEvent();
        const secondEvent = createSubmitEvent();

        let firstSubmission!: Promise<void>;

        act(() => {
            firstSubmission = result.current.handleSubmit(
                firstEvent
            );
        });

        expect(result.current.isSubmitting).toBe(true);

        await act(async () => {
            await result.current.handleSubmit(secondEvent);
        });

        expect(updateProduct).toHaveBeenCalledTimes(1);
        expect(firstEvent.preventDefault).toHaveBeenCalled();
        expect(secondEvent.preventDefault).toHaveBeenCalled();

        await act(async () => {
            resolveUpdate(updatedProduct);
            await firstSubmission;
        });

        expect(onProductUpdated).toHaveBeenCalledTimes(1);
        expect(result.current.isSubmitting).toBe(false);
    });
});
