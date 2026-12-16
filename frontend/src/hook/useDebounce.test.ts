
import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useDebounce } from "./useDebounce";

describe("useDebounce", () => {
    beforeEach(() => {
        vi.useFakeTimers();
    });

    afterEach(() => {
        vi.clearAllTimers();
        vi.useRealTimers();
    });

    it("should return the initial string immediately", () => {
        const { result } = renderHook(() => useDebounce("Keyboard", 500));

        expect(result.current).toBe("Keyboard");
    });

    it("should return the initial number immediately", () => {
        const { result } = renderHook(() => useDebounce(100, 500));

        expect(result.current).toBe(100);
    });

    it("should not update before the delay expires", () => {
        const { result, rerender } = renderHook(
            ({ value }) => useDebounce(value, 500),
            { initialProps: { value: "Mouse" } }
        );

        rerender({ value: "Monitor" });

        act(() => {
            vi.advanceTimersByTime(499);
        });

        expect(result.current).toBe("Mouse");
    });

    it("should update after the delay expires", () => {
        const { result, rerender } = renderHook(
            ({ value }) => useDebounce(value, 500),
            { initialProps: { value: "Mouse" } }
        );

        rerender({ value: "Monitor" });

        act(() => {
            vi.advanceTimersByTime(500);
        });

        expect(result.current).toBe("Monitor");
    });

    it("should cancel the previous timer when value changes", () => {
        const { result, rerender } = renderHook(
            ({ value }) => useDebounce(value, 500),
            { initialProps: { value: "R" } }
        );

        rerender({ value: "Re" });

        act(() => {
            vi.advanceTimersByTime(300);
        });

        rerender({ value: "React" });

        act(() => {
            vi.advanceTimersByTime(200);
        });

        expect(result.current).toBe("R");

        act(() => {
            vi.advanceTimersByTime(300);
        });

        expect(result.current).toBe("React");
    });

    it("should support numeric values", () => {
        const { result, rerender } = renderHook(
            ({ value }) => useDebounce(value, 500),
            { initialProps: { value: 10 } }
        );

        rerender({ value: 25 });

        act(() => {
            vi.advanceTimersByTime(500);
        });

        expect(result.current).toBe(25);
    });

    it("should restart the timer when delay changes", () => {
        const { result, rerender } = renderHook(
            ({ value, delay }) => useDebounce(value, delay),
            { initialProps: { value: "A", delay: 500 } }
        );

        rerender({ value: "B", delay: 500 });

        act(() => {
            vi.advanceTimersByTime(200);
        });

        rerender({ value: "B", delay: 1000 });

        act(() => {
            vi.advanceTimersByTime(300);
        });

        expect(result.current).toBe("A");

        act(() => {
            vi.advanceTimersByTime(700);
        });

        expect(result.current).toBe("B");
    });

    it("should clear the timer when unmounted", () => {
        const { rerender, unmount } = renderHook(
            ({ value }) => useDebounce(value, 500),
            { initialProps: { value: "Initial" } }
        );

        rerender({ value: "Updated" });
        unmount();

        expect(vi.getTimerCount()).toBe(0);
    });
});
