
import { beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { ProductEditForm } from "./ProductEditForm";
import { updateProduct } from "../services/productService";
import type { Product } from "../types/product";

vi.mock("../services/productService", () => ({
    updateProduct: vi.fn()
}));

describe("ProductEditForm", () => {
    const product: Product = {
        id: 1,
        name: "Keyboard",
        price: "25000.00"
    };

    beforeEach(() => {
        vi.resetAllMocks();
    });

    it("should display the current product information", () => {
        render(
            <ProductEditForm
                product={product}
                onProductUpdated={vi.fn()}
            />
        );

        expect(screen.getByText("Keyboard")).toBeInTheDocument();
        expect(screen.getByRole("textbox")).toHaveValue("25000.00");
        expect(screen.getByRole("button", { name: "Save Changes" })).toBeInTheDocument();
    });

    it("should reject a zero price", () => {
        render(
            <ProductEditForm
                product={product}
                onProductUpdated={vi.fn()}
            />
        );

        fireEvent.change(screen.getByRole("textbox"), {
            target: { value: "0" }
        });

        fireEvent.click(screen.getByRole("button", { name: "Save Changes" }));

        expect(screen.getByText("Price must be greater than zero")).toBeInTheDocument();
        expect(updateProduct).not.toHaveBeenCalled();
    });

    it("should reject a negative price", () => {
        render(
            <ProductEditForm
                product={product}
                onProductUpdated={vi.fn()}
            />
        );

        fireEvent.change(screen.getByRole("textbox"), {
            target: { value: "-500" }
        });

        fireEvent.click(screen.getByRole("button", { name: "Save Changes" }));

        expect(screen.getByText("Price must be greater than zero")).toBeInTheDocument();
        expect(updateProduct).not.toHaveBeenCalled();
    });

    it("should update the product price successfully", async () => {
        const onProductUpdated = vi.fn();

        vi.mocked(updateProduct).mockResolvedValue({
            id: 1,
            name: "Keyboard",
            price: "30000.00"
        });

        render(
            <ProductEditForm
                product={product}
                onProductUpdated={onProductUpdated}
            />
        );

        fireEvent.change(screen.getByRole("textbox"), {
            target: { value: "30000" }
        });

        fireEvent.click(screen.getByRole("button", { name: "Save Changes" }));

        await waitFor(() => {
            expect(updateProduct).toHaveBeenCalledWith(1, 30000);
        });

        await waitFor(() => {
            expect(onProductUpdated).toHaveBeenCalledTimes(1);
        });
    });

    it("should display an error when updating fails", async () => {
        const onProductUpdated = vi.fn();

        vi.mocked(updateProduct).mockRejectedValue(
            new Error("Failed to update product")
        );

        render(
            <ProductEditForm
                product={product}
                onProductUpdated={onProductUpdated}
            />
        );

        fireEvent.change(screen.getByRole("textbox"), {
            target: { value: "30000" }
        });

        fireEvent.click(screen.getByRole("button", { name: "Save Changes" }));

        expect(
            await screen.findByText("Failed to update product")
        ).toBeInTheDocument();

        expect(onProductUpdated).not.toHaveBeenCalled();

        expect(screen.getByRole("button", { name: "Save Changes" })).toBeEnabled();
    });
});
