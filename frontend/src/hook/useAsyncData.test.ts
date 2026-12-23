
import { act, renderHook, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { useAsyncData } from "./useAsyncData";

describe("useAsyncData", () => {
    it("should initialize with loading state", () => {
        const fetcher = vi.fn(
            () => new Promise<string>(() => {})
        );

        const { result } = renderHook(() => useAsyncData(fetcher));

        expect(result.current.data).toBeNull();
        expect(result.current.loading).toBe(true);
        expect(result.current.error).toBeNull();
    });

    it("should fetch data successfully", async () => {
        const fetcher = vi.fn(async () => ["Keyboard", "Mouse"]);

        const { result } = renderHook(() => useAsyncData(fetcher));

        await waitFor(() => {
            expect(result.current.data).toEqual(["Keyboard", "Mouse"]);
        });

        expect(result.current.loading).toBe(false);
        expect(result.current.error).toBeNull();
        expect(fetcher).toHaveBeenCalledTimes(1);
    });

    it("should handle an empty result", async () => {
        const fetcher = vi.fn(async () => [] as string[]);

        const { result } = renderHook(() => useAsyncData(fetcher));

        await waitFor(() => {
            expect(result.current.loading).toBe(false);
        });

        expect(result.current.data).toEqual([]);
    });

    it("should capture errors", async () => {
        const fetcher = vi.fn(async (): Promise<string[]> => {
            throw new Error("Network failure");
        });

        const { result } = renderHook(() => useAsyncData(fetcher));

        await waitFor(() => {
            expect(result.current.loading).toBe(false);
        });

        expect(result.current.error).toBe("Network failure");
        expect(result.current.data).toBeNull();
    });

    it("should handle non-Error rejections", async () => {
        const fetcher = vi.fn(async (): Promise<string[]> => {
            throw "Unexpected failure";
        });

        const { result } = renderHook(() => useAsyncData(fetcher));

        await waitFor(() => {
            expect(result.current.loading).toBe(false);
        });

        expect(result.current.error).toBe("Internal server error");
    });

    it("should ignore results after unmount", async () => {
        let resolveFetcher!: (value: string[]) => void;

        const fetcher = vi.fn(
            () => new Promise<string[]>((resolve) => {
                resolveFetcher = resolve;
            })
        );

        const { result, unmount } = renderHook(() => useAsyncData(fetcher));

        expect(result.current.loading).toBe(true);

        unmount();

        await act(async () => {
            resolveFetcher(["Keyboard"]);
        });

        expect(fetcher).toHaveBeenCalledTimes(1);
    });

    it("should ignore outdated results after fetcher changes", async () => {
        let resolveFirst!: (value: string[]) => void;

        const firstFetcher = vi.fn(
            () => new Promise<string[]>((resolve) => {
                resolveFirst = resolve;
            })
        );

        const secondFetcher = vi.fn(async () => ["Mouse"]);

        const { result, rerender } = renderHook(
            ({ fetcher }) => useAsyncData(fetcher),
            {
                initialProps: {
                    fetcher: firstFetcher as () => Promise<string[]>
                }
            }
        );

        rerender({ fetcher: secondFetcher });

        await waitFor(() => {
            expect(result.current.data).toEqual(["Mouse"]);
        });

        await act(async () => {
            resolveFirst(["Keyboard"]);
        });

        expect(result.current.data).toEqual(["Mouse"]);
        expect(result.current.loading).toBe(false);
    });

    it("should clear previous errors when fetcher changes", async () => {
        const failedFetcher = vi.fn(async (): Promise<string> => {
            throw new Error("Request failed");
        });

        const successfulFetcher = vi.fn(async () => "Success");

        const { result, rerender } = renderHook(
            ({ fetcher }) => useAsyncData(fetcher),
            {
                initialProps: {
                    fetcher: failedFetcher as () => Promise<string>
                }
            }
        );

        await waitFor(() => {
            expect(result.current.error).toBe("Request failed");
        });

        rerender({ fetcher: successfulFetcher });

        await waitFor(() => {
            expect(result.current.data).toBe("Success");
        });

        expect(result.current.error).toBeNull();
    });
});
