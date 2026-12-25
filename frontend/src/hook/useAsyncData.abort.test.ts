
import { act, renderHook, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { useAsyncData } from "./useAsyncData";

describe("useAsyncData cancellation", () => {
    it("should pass an AbortSignal to the fetcher", async () => {
        const fetcher = vi.fn(async (_signal: AbortSignal) => ["Keyboard"]);

        const { result } = renderHook(() => useAsyncData(fetcher));

        await waitFor(() => {
            expect(result.current.data).toEqual(["Keyboard"]);
        });

        expect(fetcher).toHaveBeenCalledTimes(1);
        expect(fetcher).toHaveBeenCalledWith(expect.any(AbortSignal));
    });

    it("should abort the request when unmounted", () => {
        let capturedSignal: AbortSignal | undefined;

        const fetcher = vi.fn((signal: AbortSignal) => {
            capturedSignal = signal;
            return new Promise<string[]>(() => {});
        });

        const { unmount } = renderHook(() => useAsyncData(fetcher));

        expect(capturedSignal?.aborted).toBe(false);

        unmount();

        expect(capturedSignal?.aborted).toBe(true);
    });

    it("should abort the previous request when fetcher changes", () => {
        let previousSignal: AbortSignal | undefined;

        const firstFetcher = vi.fn((signal: AbortSignal) => {
            previousSignal = signal;
            return new Promise<string[]>(() => {});
        });

        const secondFetcher = vi.fn(
            async (_signal: AbortSignal) => ["Mouse"]
        );

        const { rerender } = renderHook(
            ({ fetcher }) => useAsyncData(fetcher),
            {
                initialProps: {
                    fetcher: firstFetcher as (
                        signal: AbortSignal
                    ) => Promise<string[]>
                }
            }
        );

        rerender({ fetcher: secondFetcher });

        expect(previousSignal?.aborted).toBe(true);
        expect(secondFetcher).toHaveBeenCalledTimes(1);
    });

    it("should ignore results after cancellation", async () => {
        let resolveFetcher!: (value: string[]) => void;
        let previousSignal: AbortSignal | undefined;

        const firstFetcher = (signal: AbortSignal) => {
            previousSignal = signal;

            return new Promise<string[]>((resolve) => {
                resolveFetcher = resolve;
            });
        };

        const secondFetcher = async (_signal: AbortSignal) => ["Mouse"];

        const { result, rerender } = renderHook(
            ({ fetcher }) => useAsyncData(fetcher),
            {
                initialProps: {
                    fetcher: firstFetcher as (
                        signal: AbortSignal
                    ) => Promise<string[]>
                }
            }
        );

        rerender({ fetcher: secondFetcher });

        await waitFor(() => {
            expect(result.current.data).toEqual(["Mouse"]);
        });

        expect(previousSignal?.aborted).toBe(true);

        await act(async () => {
            resolveFetcher(["Keyboard"]);
        });

        expect(result.current.data).toEqual(["Mouse"]);
    });

    it("should ignore errors caused by cancellation", async () => {
        const fetcher = vi.fn((signal: AbortSignal) => {
            return new Promise<string[]>((_, reject) => {
                signal.addEventListener(
                    "abort",
                    () => reject(new DOMException("Aborted", "AbortError")),
                    { once: true }
                );
            });
        });

        const { result, unmount } = renderHook(() => useAsyncData(fetcher));

        expect(result.current.loading).toBe(true);

        unmount();

        await act(async () => {
            await Promise.resolve();
        });

        expect(fetcher).toHaveBeenCalledTimes(1);
    });
});
