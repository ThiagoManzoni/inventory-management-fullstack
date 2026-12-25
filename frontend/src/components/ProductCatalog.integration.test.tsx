
import { render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { ProductCatalog } from "./ProductCatalog";
import { getProducts } from "../services/productService";

vi.mock("../services/productService", () => ({
    getProducts: vi.fn()
}));

const getProductsMock = vi.mocked(getProducts);

type ProductsResponse = Awaited<ReturnType<typeof getProducts>>;

const createResponse = (
    products: Array<{ id: number; name: string; price: string }>
): ProductsResponse => {
    return {
        data: products,
        pagination: {
            page: 1,
            limit: 10,
            total: products.length,
            totalPages: products.length > 0 ? 1 : 0,
            hasNextPage: false,
            hasPreviousPage: false
        }
    } as unknown as ProductsResponse;
};

describe("ProductCatalog integration", () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    it("should request the first page without a search filter", async () => {
        getProductsMock.mockResolvedValue(createResponse([]));

        render(<ProductCatalog />);

        await waitFor(() => {
            expect(getProductsMock).toHaveBeenCalledWith(
                "",
                1,
                10,
                expect.any(AbortSignal)
            );
        });
    });

    it("should display products returned by the API", async () => {
        getProductsMock.mockResolvedValue(
            createResponse([
                { id: 1, name: "Keyboard", price: "150" },
                { id: 2, name: "Mouse", price: "80" }
            ])
        );

        render(<ProductCatalog />);

        expect(
            await screen.findByText("Name: Keyboard")
        ).toBeInTheDocument();

        expect(screen.getByText("Name: Mouse")).toBeInTheDocument();
    });

    it("should convert product prices to numbers", async () => {
        getProductsMock.mockResolvedValue(
            createResponse([
                { id: 1, name: "Keyboard", price: "150.50" }
            ])
        );

        render(<ProductCatalog />);

        expect(
            await screen.findByText("Price: 150.5")
        ).toBeInTheDocument();
    });

    it("should display API errors", async () => {
        getProductsMock.mockRejectedValue(
            new Error("Failed to get products")
        );

        render(<ProductCatalog />);

        expect(
            await screen.findByText("Failed to get products")
        ).toBeInTheDocument();

        expect(
            screen.queryByText("Name: Keyboard")
        ).not.toBeInTheDocument();
    });


it("should abort the API request when the component unmounts", async () => {
    let capturedSignal: AbortSignal | undefined;

    getProductsMock.mockImplementation(
        async (_search, _page, _limit, signal) => {
            capturedSignal = signal;

            return new Promise<Awaited<ReturnType<typeof getProducts>>>(
                () => {}
            );
        }
    );

    const { unmount } = render(<ProductCatalog />);

    await waitFor(() => {
        expect(capturedSignal).toBeDefined();
    });

    expect(capturedSignal?.aborted).toBe(false);

    unmount();

    expect(capturedSignal?.aborted).toBe(true);
});

});
