
import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import type { Product } from "../types/product";
import { ViewProvider } from "../context/ViewProvider";
import { ViewSelector } from "./ViewSelector";
import ProductList from "./ProductList";

vi.mock("./ProductCard", () => ({
    default: ({
        product,
        onProductUpdated,
        onProductDeleted
    }: {
        product: Product;
        onProductUpdated: () => void;
        onProductDeleted: () => void;
    }) => (
        <article data-testid="product-card">
            <h3>{product.name}</h3>
            <button onClick={onProductUpdated}>
                Update {product.name}
            </button>
            <button onClick={onProductDeleted}>
                Delete {product.name}
            </button>
        </article>
    )
}));

const products: Product[] = [
    {
        id: 1,
        name: "Keyboard",
        price: "25000.00"
    },
    {
        id: 2,
        name: "Mouse",
        price: "15000.00"
    }
];

const renderProductList = (
    items: Product[] = products,
    onProductUpdated = vi.fn(),
    onProductDeleted = vi.fn()
) => {
    return render(
        <ViewProvider>
            <ViewSelector />
            <ProductList
                products={items}
                onProductUpdated={onProductUpdated}
                onProductDeleted={onProductDeleted}
            />
        </ViewProvider>
    );
};

describe("ProductList", () => {
    it("should render products in grid view by default", () => {
        const { container } = renderProductList();

        expect(
            container.querySelector(".product-grid")
        ).toBeInTheDocument();

        expect(
            screen.getAllByTestId("product-card")
        ).toHaveLength(2);

        expect(screen.getByText("Keyboard")).toBeInTheDocument();
        expect(screen.getByText("Mouse")).toBeInTheDocument();
    });

    it("should update the container class when view mode changes", () => {
        const { container } = renderProductList();

        fireEvent.click(
            screen.getByRole("button", { name: "List View" })
        );

        expect(
            container.querySelector(".product-list")
        ).toBeInTheDocument();

        expect(
            container.querySelector(".product-grid")
        ).not.toBeInTheDocument();

        fireEvent.click(
            screen.getByRole("button", { name: "Grid View" })
        );

        expect(
            container.querySelector(".product-grid")
        ).toBeInTheDocument();
    });

    it("should display an empty state", () => {
        renderProductList([]);

        expect(
            screen.getByText("No products found")
        ).toBeInTheDocument();

        expect(
            screen.queryByTestId("product-card")
        ).not.toBeInTheDocument();
    });

    it("should preserve product callbacks", () => {
        const onProductUpdated = vi.fn();
        const onProductDeleted = vi.fn();

        renderProductList(
            products,
            onProductUpdated,
            onProductDeleted
        );

        fireEvent.click(
            screen.getByRole("button", {
                name: "Update Keyboard"
            })
        );

        fireEvent.click(
            screen.getByRole("button", {
                name: "Delete Mouse"
            })
        );

        expect(onProductUpdated).toHaveBeenCalledTimes(1);
        expect(onProductDeleted).toHaveBeenCalledTimes(1);
    });
});
