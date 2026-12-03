
import { beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { ProductForm } from "./ProductForm";
import { createProduct } from "../services/productService";

vi.mock("../services/productService", () => ({
    createProduct: vi.fn()
}));

describe("ProductForm", () => {
    beforeEach(() => {
        vi.resetAllMocks();
    });

    it("should render the product creation form", () => {
        render(<ProductForm onProductCreated={vi.fn()} />);

        expect(screen.getByPlaceholderText("Product name")).toBeInTheDocument();
        expect(screen.getByPlaceholderText("Product price")).toBeInTheDocument();
        expect(screen.getByRole("button", { name: "Create Product" })).toBeInTheDocument();
    });

    it("should validate required product name", () => {
        render(<ProductForm onProductCreated={vi.fn()} />);

        fireEvent.change(screen.getByPlaceholderText("Product price"), {
            target: { value: "25000" }
        });

        fireEvent.click(screen.getByRole("button", { name: "Create Product" }));

        expect(screen.getByText("Product name is required")).toBeInTheDocument();
        expect(createProduct).not.toHaveBeenCalled();
    });

    it("should reject invalid product prices", () => {
        render(<ProductForm onProductCreated={vi.fn()} />);

        fireEvent.change(screen.getByPlaceholderText("Product name"), {
            target: { value: "Keyboard" }
        });

        fireEvent.change(screen.getByPlaceholderText("Product price"), {
            target: { value: "-100" }
        });

        fireEvent.click(screen.getByRole("button", { name: "Create Product" }));

        expect(screen.getByText("Price must be greater than zero")).toBeInTheDocument();
        expect(createProduct).not.toHaveBeenCalled();
    });

    it("should create a product successfully", async () => {
        const onProductCreated = vi.fn();

        vi.mocked(createProduct).mockResolvedValue({
            id: 1,
            name: "Keyboard",
            price: "25000.00"
        });

        render(<ProductForm onProductCreated={onProductCreated} />);

        fireEvent.change(screen.getByPlaceholderText("Product name"), {
            target: { value: "  Keyboard  " }
        });

        fireEvent.change(screen.getByPlaceholderText("Product price"), {
            target: { value: "25000" }
        });

        fireEvent.click(screen.getByRole("button", { name: "Create Product" }));

        await waitFor(() => {
            expect(createProduct).toHaveBeenCalledWith({
                name: "Keyboard",
                price: 25000
            });
        });

        await waitFor(() => {
            expect(onProductCreated).toHaveBeenCalledTimes(1);
        });

        expect(screen.getByPlaceholderText("Product name")).toHaveValue("");
        expect(screen.getByPlaceholderText("Product price")).toHaveValue(null);
    });

    it("should display an error when product creation fails", async () => {
        const onProductCreated = vi.fn();

        vi.mocked(createProduct).mockRejectedValue(
            new Error("Failed to create product")
        );

        render(<ProductForm onProductCreated={onProductCreated} />);

        fireEvent.change(screen.getByPlaceholderText("Product name"), {
            target: { value: "Keyboard" }
        });

        fireEvent.change(screen.getByPlaceholderText("Product price"), {
            target: { value: "25000" }
        });

        fireEvent.click(screen.getByRole("button", { name: "Create Product" }));

        expect(
            await screen.findByText("Failed to create product")
        ).toBeInTheDocument();

        expect(onProductCreated).not.toHaveBeenCalled();

        expect(screen.getByRole("button", { name: "Create Product" })).toBeEnabled();
    });
});
