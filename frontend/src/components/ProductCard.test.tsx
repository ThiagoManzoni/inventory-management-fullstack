
import { beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import ProductCard from "./ProductCard";
import { deleteProduct, updateProduct } from "../services/productService";
import type { Product } from "../types/product";

vi.mock("../services/productService", () => ({
    deleteProduct: vi.fn(),
    updateProduct: vi.fn()
}));

describe("ProductCard", () => {
    const product: Product = {
        id: 1,
        name: "Keyboard",
        price: "25000.00"
    };

    beforeEach(() => {
        vi.resetAllMocks();
    });

    const renderProductCard = (
        onProductUpdated = vi.fn(),
        onProductDeleted = vi.fn()
    ) => {
        return render(
            <ProductCard
                product={product}
                onProductUpdated={onProductUpdated}
                onProductDeleted={onProductDeleted}
            />
        );
    };

    it("should display product information", () => {
        renderProductCard();

        expect(screen.getByText(/Product name : Keyboard/)).toBeInTheDocument();
        expect(screen.getByText(/Price : 25000.00/)).toBeInTheDocument();
        expect(screen.getByText(/Id : 1/)).toBeInTheDocument();
    });

    it("should open the edit form", () => {
        renderProductCard();

        fireEvent.click(screen.getByRole("button", { name: "Edit Price" }));

        expect(screen.getByRole("button", { name: "Save Changes" })).toBeInTheDocument();
        expect(screen.getByRole("textbox")).toHaveValue("25000.00");

        expect(screen.queryByRole("button", { name: "Delete Product" })).not.toBeInTheDocument();
    });

    it("should cancel product editing", () => {
        renderProductCard();

        fireEvent.click(screen.getByRole("button", { name: "Edit Price" }));

        fireEvent.click(screen.getByRole("button", { name: "Cancel" }));

        expect(screen.getByRole("button", { name: "Edit Price" })).toBeInTheDocument();
        expect(screen.queryByRole("button", { name: "Save Changes" })).not.toBeInTheDocument();

        expect(updateProduct).not.toHaveBeenCalled();
    });

    it("should notify the parent after updating a product", async () => {
        const onProductUpdated = vi.fn();

        vi.mocked(updateProduct).mockResolvedValue({
            id: 1,
            name: "Keyboard",
            price: "30000.00"
        });

        renderProductCard(onProductUpdated);

        fireEvent.click(screen.getByRole("button", { name: "Edit Price" }));

        fireEvent.change(screen.getByRole("textbox"), {
            target: { value: "30000" }
        });

        fireEvent.click(screen.getByRole("button", { name: "Save Changes" }));

        await waitFor(() => {
            expect(onProductUpdated).toHaveBeenCalledTimes(1);
        });

        expect(updateProduct).toHaveBeenCalledWith(1, 30000);

        expect(screen.getByRole("button", { name: "Edit Price" })).toBeInTheDocument();
    });

    it("should display delete confirmation", () => {
        renderProductCard();

        fireEvent.click(screen.getByRole("button", { name: "Delete Product" }));

        expect(
            screen.getByText("Are you sure you want to delete this product")
        ).toBeInTheDocument();

        expect(screen.getByRole("button", { name: "Confirm Delete" })).toBeInTheDocument();

        expect(screen.queryByRole("button", { name: "Edit Price" })).not.toBeInTheDocument();
    });

    it("should cancel product deletion", () => {
        renderProductCard();

        fireEvent.click(screen.getByRole("button", { name: "Delete Product" }));
        fireEvent.click(screen.getByRole("button", { name: "Cancel" }));

        expect(screen.getByRole("button", { name: "Delete Product" })).toBeInTheDocument();
        expect(screen.queryByRole("button", { name: "Confirm Delete" })).not.toBeInTheDocument();

        expect(deleteProduct).not.toHaveBeenCalled();
    });

    it("should delete a product successfully", async () => {
        const onProductDeleted = vi.fn();

        vi.mocked(deleteProduct).mockResolvedValue(undefined);

        renderProductCard(vi.fn(), onProductDeleted);

        fireEvent.click(screen.getByRole("button", { name: "Delete Product" }));
        fireEvent.click(screen.getByRole("button", { name: "Confirm Delete" }));

        await waitFor(() => {
            expect(deleteProduct).toHaveBeenCalledWith(1);
        });

        await waitFor(() => {
            expect(onProductDeleted).toHaveBeenCalledTimes(1);
        });
    });

    it("should display an error when deletion fails", async () => {
        const onProductDeleted = vi.fn();

        vi.mocked(deleteProduct).mockRejectedValue(
            new Error("Failed to delete product")
        );

        renderProductCard(vi.fn(), onProductDeleted);

        fireEvent.click(screen.getByRole("button", { name: "Delete Product" }));
        fireEvent.click(screen.getByRole("button", { name: "Confirm Delete" }));

        expect(
            await screen.findByText("Failed to delete product")
        ).toBeInTheDocument();

        expect(onProductDeleted).not.toHaveBeenCalled();

        expect(screen.getByRole("button", { name: "Confirm Delete" })).toBeEnabled();
    });
});
