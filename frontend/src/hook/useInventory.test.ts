
import { act, renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { useInventory } from "./useInventory";

describe("useInventory", () => {
    it("should initialize with the default inventory", () => {
        const { result } = renderHook(() => useInventory());

        expect(result.current.stock).toBe(10);
        expect(result.current.reserved).toBe(0);
        expect(result.current.lastAction).toBeNull();
    });

    it("should add stock", () => {
        const { result } = renderHook(() => useInventory());

        act(() => {
            result.current.addStock(5);
        });

        expect(result.current.stock).toBe(15);
        expect(result.current.lastAction).toBe("addStock");
    });

    it("should remove stock", () => {
        const { result } = renderHook(() => useInventory());

        act(() => {
            result.current.removeStock(4);
        });

        expect(result.current.stock).toBe(6);
        expect(result.current.lastAction).toBe("removeStock");
    });

    it("should reserve stock", () => {
        const { result } = renderHook(() => useInventory());

        act(() => {
            result.current.reserveStock(3);
        });

        expect(result.current.stock).toBe(7);
        expect(result.current.reserved).toBe(3);
        expect(result.current.lastAction).toBe("reserveStock");
    });

    it("should release reserved stock", () => {
        const { result } = renderHook(() => useInventory());

        act(() => {
            result.current.reserveStock(4);
        });

        act(() => {
            result.current.releaseStock(2);
        });

        expect(result.current.stock).toBe(8);
        expect(result.current.reserved).toBe(2);
        expect(result.current.lastAction).toBe("releaseStock");
    });

    it("should reset the inventory", () => {
        const { result } = renderHook(() => useInventory());

        act(() => {
            result.current.addStock(5);
            result.current.reserveStock(3);
        });

        act(() => {
            result.current.resetStock();
        });

        expect(result.current.stock).toBe(10);
        expect(result.current.reserved).toBe(0);
        expect(result.current.lastAction).toBeNull();
    });

    it("should reject invalid stock operations", () => {
        const { result } = renderHook(() => useInventory());

        act(() => {
            result.current.removeStock(20);
            result.current.reserveStock(-5);
            result.current.releaseStock(3);
        });

        expect(result.current.stock).toBe(10);
        expect(result.current.reserved).toBe(0);
        expect(result.current.lastAction).toBeNull();
    });

    it("should keep independent state between hook instances", () => {
        const first = renderHook(() => useInventory());
        const second = renderHook(() => useInventory());

        act(() => {
            first.result.current.addStock(5);
        });

        expect(first.result.current.stock).toBe(15);
        expect(second.result.current.stock).toBe(10);
    });
});
