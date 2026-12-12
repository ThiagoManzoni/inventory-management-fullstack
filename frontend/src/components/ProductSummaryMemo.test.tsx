
import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import type { Product } from "../types/product";
import { ProductSummaryMemo } from "./ProductSummaryMemo";
import { ProductSummary } from "./ProductSummary";

vi.mock("./ProductSummary", () => ({
    ProductSummary: vi.fn(({ products }: { products: Product[] }) => (
        <div data-testid="product-summary">
            Total products: {products.length}
        </div>
    ))
}));

const mockProducts: Product[] = [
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

describe("ProductSummaryMemo", () => {
    it("should render the product summary", () => {
        render(<ProductSummaryMemo products={mockProducts} />);

        expect(
            screen.getByTestId("product-summary")
        ).toBeInTheDocument();

        expect(
            screen.getByText("Total products: 2")
        ).toBeInTheDocument();
    });

    it("should skip rendering when products reference remains unchanged", () => {
        const { rerender } = render(
            <ProductSummaryMemo products={mockProducts} />
        );

        expect(ProductSummary).toHaveBeenCalledTimes(1);

        rerender(
            <ProductSummaryMemo products={mockProducts} />
        );

        expect(ProductSummary).toHaveBeenCalledTimes(1);
    });

    it("should render again when products reference changes", () => {
        const { rerender } = render(
            <ProductSummaryMemo products={mockProducts} />
        );

        expect(ProductSummary).toHaveBeenCalledTimes(1);

        const updatedProducts = [...mockProducts];

        rerender(
            <ProductSummaryMemo products={updatedProducts} />
        );

        expect(ProductSummary).toHaveBeenCalledTimes(2);
    });
});
