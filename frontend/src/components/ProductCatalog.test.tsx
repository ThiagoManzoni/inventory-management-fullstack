
import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { ProductCatalog } from "./ProductCatalog";
import { useAsyncData } from "../hook/useAsyncData";

vi.mock("../hook/useAsyncData", () => ({
    useAsyncData: vi.fn()
}));

const useAsyncDataMock = vi.mocked(useAsyncData);

const products = [
    { id: 1, name: "Keyboard", price: 150 },
    { id: 2, name: "Mouse", price: 80 },
    { id: 3, name: "Monitor", price: 300 }
];

describe("ProductCatalog", () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    it("should display loading state", () => {
        useAsyncDataMock.mockReturnValue({
            data: null,
            loading: true,
            error: null
        });

        render(<ProductCatalog />);

        expect(screen.getByText("Loading products...")).toBeInTheDocument();
    });

    it("should display an error message", () => {
        useAsyncDataMock.mockReturnValue({
            data: null,
            loading: false,
            error: "Failed to load products"
        });

        render(<ProductCatalog />);

        expect(
            screen.getByText("Failed to load products")
        ).toBeInTheDocument();
    });

    it("should display empty state", () => {
        useAsyncDataMock.mockReturnValue({
            data: [],
            loading: false,
            error: null
        });

        render(<ProductCatalog />);

        expect(
            screen.getByText("No products available")
        ).toBeInTheDocument();
    });

    it("should render all products", () => {
        useAsyncDataMock.mockReturnValue({
            data: products,
            loading: false,
            error: null
        });

        render(<ProductCatalog />);

        expect(screen.getByText("Name: Keyboard")).toBeInTheDocument();
        expect(screen.getByText("Name: Mouse")).toBeInTheDocument();
        expect(screen.getByText("Name: Monitor")).toBeInTheDocument();
    });

    it("should display product prices", () => {
        useAsyncDataMock.mockReturnValue({
            data: products,
            loading: false,
            error: null
        });

        render(<ProductCatalog />);

        expect(screen.getByText("Price: 150")).toBeInTheDocument();
        expect(screen.getByText("Price: 80")).toBeInTheDocument();
        expect(screen.getByText("Price: 300")).toBeInTheDocument();
    });

    it("should prioritize loading over existing data", () => {
        useAsyncDataMock.mockReturnValue({
            data: products,
            loading: true,
            error: null
        });

        render(<ProductCatalog />);

        expect(screen.getByText("Loading products...")).toBeInTheDocument();
        expect(screen.queryByText("Name: Keyboard")).not.toBeInTheDocument();
    });
});
