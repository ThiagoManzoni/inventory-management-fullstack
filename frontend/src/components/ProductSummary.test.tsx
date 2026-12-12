
import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import type { Product } from "../types/product";
import { ProductSummary } from "./ProductSummary";

const mockProducts: Product[] = [
    {
        id: 1,
        name: "Keyboard",
        price: "20000.00"
    },
    {
        id: 2,
        name: "Mouse",
        price: "10000.00"
    },
    {
        id: 3,
        name: "Monitor",
        price: "40000.00"
    }
];

describe("ProductSummary", () => {
    it("should display the product count", () => {
        render(<ProductSummary products={mockProducts} />);

        expect(
            screen.getByText("Total products: 3")
        ).toBeInTheDocument();
    });

    it("should calculate the total price", () => {
        render(<ProductSummary products={mockProducts} />);

        expect(
            screen.getByText("Total value: 70000.00")
        ).toBeInTheDocument();
    });

    it("should calculate the average price", () => {
        render(<ProductSummary products={mockProducts} />);

        expect(
            screen.getByText("Average price: 23333.33")
        ).toBeInTheDocument();
    });

    it("should display the most expensive product", () => {
        render(<ProductSummary products={mockProducts} />);

        expect(
            screen.getByText("Most expensive: Monitor")
        ).toBeInTheDocument();
    });

    it("should handle an empty product list", () => {
        render(<ProductSummary products={[]} />);

        expect(
            screen.getByText("Total products: 0")
        ).toBeInTheDocument();

        expect(
            screen.getByText("Total value: 0.00")
        ).toBeInTheDocument();

        expect(
            screen.getByText("Average price: 0.00")
        ).toBeInTheDocument();

        expect(
            screen.getByText("Most expensive: No products available")
        ).toBeInTheDocument();
    });

    it("should update the summary when products change", () => {
        const { rerender } = render(
            <ProductSummary products={mockProducts} />
        );

        expect(
            screen.getByText("Total products: 3")
        ).toBeInTheDocument();

        const updatedProducts: Product[] = [
            ...mockProducts,
            {
                id: 4,
                name: "Laptop",
                price: "100000.00"
            }
        ];

        rerender(
            <ProductSummary products={updatedProducts} />
        );

        expect(
            screen.getByText("Total products: 4")
        ).toBeInTheDocument();

        expect(
            screen.getByText("Total value: 170000.00")
        ).toBeInTheDocument();

        expect(
            screen.getByText("Most expensive: Laptop")
        ).toBeInTheDocument();
    });
});
