
import { act, renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { ViewProvider } from "../context/ViewProvider";
import { useView } from "./useView";

describe("useView", () => {
    it("should initialize with grid view", () => {
        const { result } = renderHook(() => useView(), {
            wrapper: ViewProvider
        });

        expect(result.current.viewMode).toBe("grid");
    });

    it("should change the view mode", () => {
        const { result } = renderHook(() => useView(), {
            wrapper: ViewProvider
        });

        act(() => {
            result.current.changeViewMode("list");
        });

        expect(result.current.viewMode).toBe("list");

        act(() => {
            result.current.changeViewMode("grid");
        });

        expect(result.current.viewMode).toBe("grid");
    });

    it("should maintain independent provider states", () => {
        const first = renderHook(() => useView(), {
            wrapper: ViewProvider
        });

        const second = renderHook(() => useView(), {
            wrapper: ViewProvider
        });

        act(() => {
            first.result.current.changeViewMode("list");
        });

        expect(first.result.current.viewMode).toBe("list");
        expect(second.result.current.viewMode).toBe("grid");
    });

    it("should throw an error outside ViewProvider", () => {
        expect(() => {
            renderHook(() => useView());
        }).toThrow("useView must be used within ViewProvider");
    });
});
