
import { beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen, within } from "@testing-library/react";
import { useProducts } from "./hook/useProduct";
import { ViewProvider } from "./context/ViewProvider";
import type { Product } from "./types/product";
import App from "./App";

vi.mock("./hook/useProduct", () => ({
    useProducts: vi.fn()
}));

vi.mock("./components/ProductList", () => ({
    default: ({ products }: { products: Product[] }) => (
        <div data-testid="product-list">
            {products.map((product) => (
                <p key={product.id}>{product.name}</p>
            ))}
        </div>
    )
}));

vi.mock("./components/Pagination", () => ({
    default: () => <nav aria-label="Product pagination" />
}));

vi.mock("./components/ProductSearch", () => ({
    default: () => <input placeholder="Search products" />
}));

vi.mock("./components/ProductForm", () => ({
    ProductForm: () => <form aria-label="Create product form" />
}));

const mockProducts: Product[] = [
    {
        id: 1,
        name: "Keyboard",
        price: "25000.00"
    }
];

const createHookState = (
    overrides: Partial<ReturnType<typeof useProducts>> = {}
): ReturnType<typeof useProducts> => ({
    products: mockProducts,
    loading: false,
    error: null,
    page: 1,
    pagination: {
        page: 1,
        limit: 2,
        total: 1,
        totalPages: 1,
        hasNextPage: false,
        hasPreviousPage: false
    },
    search: "",
    changeSearch: vi.fn(),
    changePage: vi.fn(),
    refreshProducts: vi.fn(),
    ...overrides
});

const renderApp = () => {
    return render(
        <ViewProvider>
            <App />
        </ViewProvider>
    );
};

describe("App component composition", () => {
    beforeEach(() => {
        vi.resetAllMocks();
    });

    it("should render products inside the Products panel", () => {
        vi.mocked(useProducts).mockReturnValue(createHookState());

        renderApp();

        const heading = screen.getByRole("heading", {
            name: "Products",
            level: 2
        });

        const section = heading.closest("section");

        expect(section).not.toBeNull();

        expect(
            within(section!).getByTestId("product-list")
        ).toBeInTheDocument();
    });

    it("should render pagination inside the Products panel only once", () => {
        vi.mocked(useProducts).mockReturnValue(createHookState());

        renderApp();

        const heading = screen.getByRole("heading", {
            name: "Products"
        });

        const section = heading.closest("section");

        expect(section).not.toBeNull();

        expect(
            within(section!).getByRole("navigation", {
                name: "Product pagination"
            })
        ).toBeInTheDocument();

        expect(
            screen.getAllByRole("navigation", {
                name: "Product pagination"
            })
        ).toHaveLength(1);
    });

    it("should render the creation form inside the Create Product panel", () => {
        vi.mocked(useProducts).mockReturnValue(createHookState());

        renderApp();

        const heading = screen.getByRole("heading", {
            name: "Create Product",
            level: 2
        });

        const section = heading.closest("section");

        expect(section).not.toBeNull();

        expect(
            within(section!).getByRole("form", {
                name: "Create product form"
            })
        ).toBeInTheDocument();
    });

    it("should not render the Products panel when the list is empty", () => {
        vi.mocked(useProducts).mockReturnValue(
            createHookState({
                products: [],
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
            screen.getByText("No products found")
        ).toBeInTheDocument();

        expect(
            screen.queryByRole("heading", { name: "Products" })
        ).not.toBeInTheDocument();

        expect(
            screen.getByRole("heading", { name: "Create Product" })
        ).toBeInTheDocument();
    });
});
