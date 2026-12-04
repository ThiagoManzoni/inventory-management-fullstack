
import { act, renderHook, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { getProducts } from "../services/productService";
import type { ProductsResponse } from "../types/product";
import { useProducts } from "./useProduct";

vi.mock("../services/productService", () => ({
    getProducts: vi.fn()
}));

const createResponse = (
    page: number,
    names: string[],
    total = names.length
): ProductsResponse => {
    const limit = 2;
    const totalPages = Math.ceil(total / limit);

    return {
        data: names.map((name, index) => ({
            id: (page - 1) * limit + index + 1,
            name,
            price: "25000.00"
        })),
        pagination: {
            page,
            limit,
            total,
            totalPages,
            hasNextPage: page < totalPages,
            hasPreviousPage: page > 1
        }
    };
};

describe("useProducts", () => {
    beforeEach(() => {
        vi.resetAllMocks();
    });

    afterEach(() => {
        vi.restoreAllMocks();
    });

    it("should load products successfully", async () => {
        const response = createResponse(1, ["Keyboard"], 1);

        vi.mocked(getProducts).mockResolvedValue(response);

        const { result } = renderHook(() => useProducts());

        await waitFor(() => {
            expect(result.current.loading).toBe(false);
        });

        expect(result.current.products).toHaveLength(1);
        expect(result.current.products[0].name).toBe("Keyboard");
        expect(result.current.pagination?.total).toBe(1);
        expect(result.current.error).toBeNull();

        expect(getProducts).toHaveBeenCalledWith(
            "",
            1,
            2,
            expect.any(AbortSignal)
        );
    });

    it("should initialize with the correct state", async () => {
        let resolveRequest!: (value: ProductsResponse) => void;

        vi.mocked(getProducts).mockImplementation(
            () =>
                new Promise<ProductsResponse>((resolve) => {
                    resolveRequest = resolve;
                })
        );

        const { result } = renderHook(() => useProducts());

        expect(result.current.products).toEqual([]);
        expect(result.current.loading).toBe(true);
        expect(result.current.error).toBeNull();
        expect(result.current.page).toBe(1);
        expect(result.current.pagination).toBeNull();
        expect(result.current.search).toBe("");

        await act(async () => {
            resolveRequest(createResponse(1, ["Keyboard"], 1));
        });

        expect(result.current.loading).toBe(false);
    });

    it("should handle service errors", async () => {
        vi.mocked(getProducts).mockRejectedValue(
            new Error("Failed to get products")
        );

        const { result } = renderHook(() => useProducts());

        await waitFor(() => {
            expect(result.current.loading).toBe(false);
        });

        expect(result.current.error).toBe("Failed to get products");
        expect(result.current.products).toEqual([]);
    });

    it("should handle unexpected errors", async () => {
        vi.mocked(getProducts).mockRejectedValue("Unexpected failure");

        const { result } = renderHook(() => useProducts());

        await waitFor(() => {
            expect(result.current.loading).toBe(false);
        });

        expect(result.current.error).toBe(
            "An unexpected error occurred"
        );
    });

    it("should load the next page", async () => {
        const firstPage = createResponse(
            1,
            ["Keyboard", "Mouse"],
            4
        );

        const secondPage = createResponse(
            2,
            ["Monitor", "Headphones"],
            4
        );

        vi.mocked(getProducts)
            .mockResolvedValueOnce(firstPage)
            .mockResolvedValueOnce(secondPage);

        const { result } = renderHook(() => useProducts());

        await waitFor(() => {
            expect(result.current.products[0]?.name).toBe("Keyboard");
        });

        act(() => {
            result.current.changePage(2);
        });

        await waitFor(() => {
            expect(result.current.page).toBe(2);
            expect(result.current.products[0]?.name).toBe("Monitor");
        });

        expect(getProducts).toHaveBeenLastCalledWith(
            "",
            2,
            2,
            expect.any(AbortSignal)
        );
    });

    it("should refresh products when refreshProducts is called", async () => {
        const initialResponse = createResponse(
            1,
            ["Keyboard"],
            1
        );

        const refreshedResponse = createResponse(
            1,
            ["Keyboard", "Mouse"],
            2
        );

        vi.mocked(getProducts)
            .mockResolvedValueOnce(initialResponse)
            .mockResolvedValueOnce(refreshedResponse);

        const { result } = renderHook(() => useProducts());

        await waitFor(() => {
            expect(result.current.products).toHaveLength(1);
        });

        act(() => {
            result.current.refreshProducts();
        });

        await waitFor(() => {
            expect(result.current.products).toHaveLength(2);
        });

        expect(result.current.products[1].name).toBe("Mouse");
        expect(getProducts).toHaveBeenCalledTimes(2);
    });

    it("should reload products after the search debounce", async () => {
        const initialResponse = createResponse(
            1,
            ["Keyboard", "Mouse"],
            2
        );

        const filteredResponse = createResponse(
            1,
            ["Mouse"],
            1
        );

        vi.mocked(getProducts)
            .mockResolvedValueOnce(initialResponse)
            .mockResolvedValueOnce(filteredResponse);

        const { result } = renderHook(() => useProducts());

        await waitFor(() => {
            expect(result.current.products).toHaveLength(2);
        });

        act(() => {
            result.current.changeSearch("Mouse");
        });

        expect(result.current.search).toBe("Mouse");
        expect(getProducts).toHaveBeenCalledTimes(1);

        await waitFor(() => {
            expect(result.current.products).toHaveLength(1);
            expect(result.current.products[0].name).toBe("Mouse");
        }, { timeout: 2000 });

        expect(getProducts).toHaveBeenLastCalledWith(
            "Mouse",
            1,
            2,
            expect.any(AbortSignal)
        );
    });

    it("should update search immediately", async () => {
        vi.mocked(getProducts).mockResolvedValue(
            createResponse(1, ["Keyboard"], 1)
        );

        const { result } = renderHook(() => useProducts());

        await waitFor(() => {
            expect(result.current.loading).toBe(false);
        });

        act(() => {
            result.current.changeSearch("Keyboard");
        });

        expect(result.current.search).toBe("Keyboard");
        expect(getProducts).toHaveBeenCalledTimes(1);
    });

    it("should navigate to the last valid page", async () => {
        const firstPage = createResponse(
            1,
            ["Keyboard", "Mouse"],
            5
        );

        const invalidPageResponse = createResponse(
            3,
            [],
            4
        );

        const lastValidPage = createResponse(
            2,
            ["Monitor", "Headphones"],
            4
        );

        vi.mocked(getProducts)
            .mockResolvedValueOnce(firstPage)
            .mockResolvedValueOnce(invalidPageResponse)
            .mockResolvedValueOnce(lastValidPage);

        const { result } = renderHook(() => useProducts());

        await waitFor(() => {
            expect(result.current.loading).toBe(false);
        });

        act(() => {
            result.current.changePage(3);
        });

        await waitFor(() => {
            expect(result.current.page).toBe(2);
            expect(result.current.products[0]?.name).toBe("Monitor");
        });

        expect(getProducts).toHaveBeenCalledTimes(3);
    });

    it("should remain on page one when no products exist", async () => {
        const emptyResponse = createResponse(1, [], 0);

        vi.mocked(getProducts).mockResolvedValue(emptyResponse);

        const { result } = renderHook(() => useProducts());

        await waitFor(() => {
            expect(result.current.loading).toBe(false);
        });

        expect(result.current.page).toBe(1);
        expect(result.current.products).toEqual([]);
        expect(result.current.pagination?.totalPages).toBe(0);
        expect(getProducts).toHaveBeenCalledTimes(1);
    });

    it("should abort the request when the hook unmounts", () => {
        let capturedSignal: AbortSignal | undefined;

        vi.mocked(getProducts).mockImplementation(
            (_search, _page, _limit, signal) => {
                capturedSignal = signal;

                return new Promise<ProductsResponse>(() => {});
            }
        );

        const { unmount } = renderHook(() => useProducts());

        expect(capturedSignal).toBeDefined();
        expect(capturedSignal?.aborted).toBe(false);

        unmount();

        expect(capturedSignal?.aborted).toBe(true);
    });

    it("should abort the previous request when the search changes", async () => {
        const signals: AbortSignal[] = [];

        vi.mocked(getProducts).mockImplementation(
            (_search, _page, _limit, signal) => {
                signals.push(signal);

                return new Promise<ProductsResponse>(() => {});
            }
        );

        const { result, unmount } = renderHook(() => useProducts());

        expect(signals).toHaveLength(1);
        expect(signals[0].aborted).toBe(false);

        act(() => {
            result.current.changeSearch("Keyboard");
        });

        await waitFor(() => {
            expect(signals).toHaveLength(2);
        }, { timeout: 2000 });

        expect(signals[0].aborted).toBe(true);
        expect(signals[1].aborted).toBe(false);

        unmount();

        expect(signals[1].aborted).toBe(true);
    });

    it("should change to a valid page", async () => {
        vi.mocked(getProducts).mockResolvedValue(
            createResponse(1, ["Keyboard", "Mouse"], 4)
        );

        const { result } = renderHook(() => useProducts());

        await waitFor(() => {
            expect(result.current.loading).toBe(false);
        });

        act(() => {
            result.current.changePage(2);
        });

        await waitFor(() => {
            expect(result.current.page).toBe(2);
            expect(getProducts).toHaveBeenCalledTimes(2);
        });

        expect(getProducts).toHaveBeenLastCalledWith(
            "",
            2,
            2,
            expect.any(AbortSignal)
        );
    });

    it.each([0, -1, -5, 2.5, NaN, Infinity])(
        "should reject invalid page %s",
        async (invalidPage) => {
            vi.mocked(getProducts).mockResolvedValue(
                createResponse(1, ["Keyboard"], 1)
            );

            const { result } = renderHook(() => useProducts());

            await waitFor(() => {
                expect(result.current.loading).toBe(false);
            });

            act(() => {
                result.current.changePage(invalidPage);
            });

            expect(result.current.page).toBe(1);
            expect(getProducts).toHaveBeenCalledTimes(1);
        }
    );

    it("should not reload products when selecting the current page", async () => {
        vi.mocked(getProducts).mockResolvedValue(
            createResponse(1, ["Keyboard"], 1)
        );

        const { result } = renderHook(() => useProducts());

        await waitFor(() => {
            expect(result.current.loading).toBe(false);
        });

        act(() => {
            result.current.changePage(1);
        });

        expect(result.current.page).toBe(1);
        expect(getProducts).toHaveBeenCalledTimes(1);
    });
});
