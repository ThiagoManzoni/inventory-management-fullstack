
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { ProductRegistrationForm } from "./ProductRegistrationForm";
import { createProduct } from "../services/productService";

vi.mock("../services/productService", () => ({
    createProduct: vi.fn()
}));

const createProductMock = vi.mocked(createProduct);

const fillForm = () => {
    fireEvent.change(screen.getByPlaceholderText("Insert name"), {
        target: { value: "  Keyboard  " }
    });

    fireEvent.change(screen.getByPlaceholderText("Insert price"), {
        target: { value: "150" }
    });

    fireEvent.change(screen.getByPlaceholderText("Insert stock"), {
        target: { value: "10" }
    });
};

describe("ProductRegistrationForm integration", () => {
    const onProductCreated = vi.fn();

    beforeEach(() => {
        vi.clearAllMocks();
        createProductMock.mockResolvedValue(undefined as never);
    });

    it("should create a product with converted values", async () => {
        render(
            <ProductRegistrationForm onProductCreated={onProductCreated} />
        );

        fillForm();

        fireEvent.click(screen.getByRole("button", {
            name: "Submit Product"
        }));

        await waitFor(() => {
            expect(createProductMock).toHaveBeenCalledWith({
                name: "Keyboard",
                price: 150,
                stock: 10
            });
        });
    });

    it("should notify the parent after successful creation", async () => {
        render(
            <ProductRegistrationForm onProductCreated={onProductCreated} />
        );

        fillForm();

        fireEvent.click(screen.getByRole("button", {
            name: "Submit Product"
        }));

        await waitFor(() => {
            expect(onProductCreated).toHaveBeenCalledTimes(1);
        });

        expect(
            await screen.findByText("Product saved successfully")
        ).toBeInTheDocument();
    });

    it("should not notify the parent when creation fails", async () => {
        createProductMock.mockRejectedValueOnce(
            new Error("Database unavailable")
        );

        render(
            <ProductRegistrationForm onProductCreated={onProductCreated} />
        );

        fillForm();

        fireEvent.click(screen.getByRole("button", {
            name: "Submit Product"
        }));

        expect(
            await screen.findByText("Database unavailable")
        ).toBeInTheDocument();

        expect(onProductCreated).not.toHaveBeenCalled();
    });

    it("should not send invalid products", async () => {
        render(
            <ProductRegistrationForm onProductCreated={onProductCreated} />
        );

        fireEvent.click(screen.getByRole("button", {
            name: "Submit Product"
        }));

        expect(createProductMock).not.toHaveBeenCalled();
        expect(onProductCreated).not.toHaveBeenCalled();
    });
});
