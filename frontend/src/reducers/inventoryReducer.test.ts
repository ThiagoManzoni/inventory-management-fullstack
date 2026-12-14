
import { describe, expect, it } from "vitest";
import {
    inventoryReducer,
    initialInventoryState
} from "./inventoryReducer";

import type { InventoryState } from "./inventoryReducer";

describe("inventoryReducer", () => {
    it("should have the correct initial state", () => {
        expect(initialInventoryState).toEqual({
            stock: 10,
            reserved: 0,
            lastAction: null
        });
    });

    it("should add stock", () => {
        const result = inventoryReducer(initialInventoryState, {
            type: "addStock",
            payload: 5
        });

        expect(result).toEqual({
            stock: 15,
            reserved: 0,
            lastAction: "addStock"
        });
    });

    it("should remove stock", () => {
        const result = inventoryReducer(initialInventoryState, {
            type: "removeStock",
            payload: 4
        });

        expect(result).toEqual({
            stock: 6,
            reserved: 0,
            lastAction: "removeStock"
        });
    });

    it("should reserve available stock", () => {
        const result = inventoryReducer(initialInventoryState, {
            type: "reserveStock",
            payload: 3
        });

        expect(result).toEqual({
            stock: 7,
            reserved: 3,
            lastAction: "reserveStock"
        });
    });

    it("should release reserved stock", () => {
        const state: InventoryState = {
            stock: 7,
            reserved: 3,
            lastAction: "reserveStock"
        };

        const result = inventoryReducer(state, {
            type: "releaseStock",
            payload: 2
        });

        expect(result).toEqual({
            stock: 9,
            reserved: 1,
            lastAction: "releaseStock"
        });
    });

    it("should reset the inventory", () => {
        const state: InventoryState = {
            stock: 3,
            reserved: 7,
            lastAction: "reserveStock"
        };

        const result = inventoryReducer(state, {
            type: "resetStock"
        });

        expect(result).toEqual(initialInventoryState);
    });

    it.each([0, -1, 1.5, NaN, Infinity])(
        "should reject invalid quantity %s when adding stock",
        (quantity) => {
            const result = inventoryReducer(initialInventoryState, {
                type: "addStock",
                payload: quantity
            });

            expect(result).toBe(initialInventoryState);
        }
    );

    it.each(["removeStock", "reserveStock", "releaseStock"] as const)(
        "should reject invalid quantities for %s",
        (type) => {
            const state: InventoryState = {
                stock: 10,
                reserved: 5,
                lastAction: null
            };

            for (const quantity of [0, -2, 1.5, NaN, Infinity]) {
                const result = inventoryReducer(state, {
                    type,
                    payload: quantity
                });

                expect(result).toBe(state);
            }
        }
    );

    it("should reject removing more stock than available", () => {
        const result = inventoryReducer(initialInventoryState, {
            type: "removeStock",
            payload: 15
        });

        expect(result).toBe(initialInventoryState);
    });

    it("should reject reserving more stock than available", () => {
        const result = inventoryReducer(initialInventoryState, {
            type: "reserveStock",
            payload: 15
        });

        expect(result).toBe(initialInventoryState);
    });

    it("should reject releasing more stock than reserved", () => {
        const state: InventoryState = {
            stock: 7,
            reserved: 3,
            lastAction: "reserveStock"
        };

        const result = inventoryReducer(state, {
            type: "releaseStock",
            payload: 5
        });

        expect(result).toBe(state);
    });

    it("should reject unsafe stock addition", () => {
        const state: InventoryState = {
            stock: Number.MAX_SAFE_INTEGER,
            reserved: 0,
            lastAction: null
        };

        const result = inventoryReducer(state, {
            type: "addStock",
            payload: 1
        });

        expect(result).toBe(state);
    });

    it("should reject unsafe reservation totals", () => {
        const state: InventoryState = {
            stock: 10,
            reserved: Number.MAX_SAFE_INTEGER,
            lastAction: null
        };

        const result = inventoryReducer(state, {
            type: "reserveStock",
            payload: 1
        });

        expect(result).toBe(state);
    });

    it("should reject unsafe release totals", () => {
        const state: InventoryState = {
            stock: Number.MAX_SAFE_INTEGER,
            reserved: 5,
            lastAction: null
        };

        const result = inventoryReducer(state, {
            type: "releaseStock",
            payload: 1
        });

        expect(result).toBe(state);
    });

    it("should preserve the previous state when an action fails", () => {
        const state: InventoryState = {
            stock: 7,
            reserved: 3,
            lastAction: "reserveStock"
        };

        const result = inventoryReducer(state, {
            type: "removeStock",
            payload: 20
        });

        expect(result).toBe(state);
        expect(result.lastAction).toBe("reserveStock");
    });

    it("should not mutate the original state", () => {
        const state: InventoryState = {
            stock: 10,
            reserved: 0,
            lastAction: null
        };

        const originalState = { ...state };

        const result = inventoryReducer(state, {
            type: "reserveStock",
            payload: 4
        });

        expect(state).toEqual(originalState);
        expect(result).not.toBe(state);
        expect(result.stock).toBe(6);
        expect(result.reserved).toBe(4);
    });
});
