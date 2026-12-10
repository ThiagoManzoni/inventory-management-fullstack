
import { beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import type { Product } from "./types/product";
import { useProducts } from "./hook/useProduct";
import { ViewProvider } from "./context/ViewProvider";
import App from "./App";

vi.mock("./hook/useProduct", () => ({
    useProducts: vi.fn()
}));

vi.mock("./components/ProductList", () => ({
    default: ({ products }: { products: Product[] }) => (
        <div data-testid="product-list">
            {products.map((product) => (
                <span key={product.id}>{product.name}</span>
            ))}
        </div>
    )
}));

vi.mock("./components/Pagination", () => ({
    default: ({
        onPageChange
    }: {
        onPageChange: (page: number) => void;
    }) => (
        <div data-testid="pagination">
            <button onClick={() => onPageChange(2)}>
                Next Page
            </button>
        </div>
    )
}));

vi.mock("./components/ProductSearch", () => ({
    default: ({
        search,
        onSearchChange
    }: {
        search: string;
        onSearchChange: (value: string) => void;
    }) => (
        <input
            placeholder="Search products"
            value={search}
            onChange={(event) => onSearchChange(event.target.value)}
        />
    )
}));

vi.mock("./components/ProductForm", () => ({
    ProductForm: () => <div data-testid="product-form" />
}));

type HookState = ReturnType<typeof useProducts>;

const createHookState = (
    overrides: Partial<HookState> = {}
): HookState => ({
    products: [],
    loading: false,
    error: null,
    page: 1,
    pagination: {
        page: 1,
        limit: 2,
        total: 0,
        totalPages: 0,
        hasNextPage: false,
        hasPreviousPage: false
    },
    search: "",
    changeSearch: vi.fn(),
    changePage: vi.fn(),
    refreshProducts: vi.fn(),
    ...overrides
});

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

const renderApp = () => {
    return render(
        <ViewProvider>
            <App />
        </ViewProvider>
    );
};

describe("App", () => {
    beforeEach(() => {
        vi.resetAllMocks();
    });

    it("should display loading state", () => {
        vi.mocked(useProducts).mockReturnValue(
            createHookState({
                loading: true
            })
        );

        renderApp();

        expect(
            screen.getByText("Loading products...")
        ).toBeInTheDocument();

        expect(
            screen.queryByText("No products found")
        ).not.toBeInTheDocument();

        expect(
            screen.queryByRole("button", { name: "Retry" })
        ).not.toBeInTheDocument();
    });

    it("should display an error and retry button", () => {
        vi.mocked(useProducts).mockReturnValue(
            createHookState({
                error: "Failed to get products"
            })
        );

        renderApp();

        expect(
            screen.getByText("Failed to get products")
        ).toBeInTheDocument();

        expect(
            screen.getByRole("button", { name: "Retry" })
        ).toBeInTheDocument();

        expect(
            screen.queryByTestId("product-list")
        ).not.toBeInTheDocument();
    });

    it("should retry when the retry button is clicked", () => {
        const refreshProducts = vi.fn();

        vi.mocked(useProducts).mockReturnValue(
            createHookState({
                error: "Failed to get products",
                refreshProducts
            })
        );

        renderApp();

        fireEvent.click(
            screen.getByRole("button", { name: "Retry" })
        );

        expect(refreshProducts).toHaveBeenCalledTimes(1);
    });

    it("should display an empty state when no products exist", () => {
        vi.mocked(useProducts).mockReturnValue(
            createHookState({
                products: [],
                loading: false,
                error: null
            })
        );

        renderApp();

        expect(
            screen.getByText("No products found")
        ).toBeInTheDocument();

        expect(
            screen.queryByTestId("product-list")
        ).not.toBeInTheDocument();

        expect(
            screen.queryByTestId("pagination")
        ).not.toBeInTheDocument();
    });

    it("should display products when the request succeeds", () => {
        vi.mocked(useProducts).mockReturnValue(
            createHookState({
                products: mockProducts,
                pagination: {
                    page: 1,
                    limit: 2,
                    total: 2,
                    totalPages: 1,
                    hasNextPage: false,
                    hasPreviousPage: false
                }
            })
        );

        renderApp();

        expect(screen.getByText("Keyboard")).toBeInTheDocument();
        expect(screen.getByText("Mouse")).toBeInTheDocument();

        expect(
            screen.getByTestId("product-list")
        ).toBeInTheDocument();

        expect(
            screen.queryByText("No products found")
        ).not.toBeInTheDocument();

        expect(
            screen.queryByRole("button", { name: "Retry" })
        ).not.toBeInTheDocument();
    });

    it("should not display pagination when totalPages is zero", () => {
        vi.mocked(useProducts).mockReturnValue(
            createHookState({
                pagination: {
                    page: 1,
                    limit: 2,
                    total: 0,
                    totalPages: 0,
                    hasNextPage: false,
                    hasPreviousPage: false
                }
            })
        );

        renderApp();

        expect(
            screen.queryByTestId("pagination")
        ).not.toBeInTheDocument();
    });

    it("should display pagination when pages exist", () => {
        vi.mocked(useProducts).mockReturnValue(
            createHookState({
                products: mockProducts,
                pagination: {
                    page: 1,
                    limit: 2,
                    total: 4,
                    totalPages: 2,
                    hasNextPage: true,
                    hasPreviousPage: false
                }
            })
        );

        renderApp();

        expect(
            screen.getByTestId("pagination")
        ).toBeInTheDocument();
    });

    it("should change the page when pagination is used", () => {
        const changePage = vi.fn();

        vi.mocked(useProducts).mockReturnValue(
            createHookState({
                products: mockProducts,
                changePage,
                pagination: {
                    page: 1,
                    limit: 2,
                    total: 4,
                    totalPages: 2,
                    hasNextPage: true,
                    hasPreviousPage: false
                }
            })
        );

        renderApp();

        fireEvent.click(
            screen.getByRole("button", { name: "Next Page" })
        );

        expect(changePage).toHaveBeenCalledWith(2);
        expect(changePage).toHaveBeenCalledTimes(1);
    });

    it("should update search when the input changes", () => {
        const changeSearch = vi.fn();

        vi.mocked(useProducts).mockReturnValue(
            createHookState({
                changeSearch
            })
        );

        renderApp();

        fireEvent.change(
            screen.getByPlaceholderText("Search products"),
            {
                target: {
                    value: "Keyboard"
                }
            }
        );

        expect(changeSearch).toHaveBeenCalledWith("Keyboard");
    });
});
