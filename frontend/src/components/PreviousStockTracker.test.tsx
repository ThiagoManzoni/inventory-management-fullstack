
import { describe, expect, it } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { PreviousStockTracker } from "./PreviousStockTracker";

const setup = () => {
    render(<PreviousStockTracker />);

    const clickAdd = () => {
        fireEvent.click(screen.getByRole("button", { name: "Add Stock" }));
    };

    const clickRemove = () => {
        fireEvent.click(screen.getByRole("button", { name: "Remove Stock" }));
    };

    const clickReset = () => {
        fireEvent.click(screen.getByRole("button", { name: "Reset Stock" }));
    };

    const expectStock = (current: number, previous: number) => {
        expect(
            screen.getByText(`Current Stock : ${current}`)
        ).toBeInTheDocument();

        expect(
            screen.getByText(`Previous Stock : ${previous}`)
        ).toBeInTheDocument();
    };

    return { clickAdd, clickRemove, clickReset, expectStock };
};

describe("PreviousStockTracker", () => {
    it("should initialize both values at ten", () => {
        const { expectStock } = setup();

        expectStock(10, 10);
    });

    it("should increment stock and preserve the previous value", () => {
        const { clickAdd, expectStock } = setup();

        clickAdd();

        expectStock(11, 10);
    });

    it("should update the previous value after multiple increments", () => {
        const { clickAdd, expectStock } = setup();

        clickAdd();
        clickAdd();

        expectStock(12, 11);
    });

    it("should decrement stock and preserve the previous value", () => {
        const { clickRemove, expectStock } = setup();

        clickRemove();

        expectStock(9, 10);
    });

    it("should track the previous value across different operations", () => {
        const { clickAdd, clickRemove, expectStock } = setup();

        clickAdd();
        clickAdd();
        clickRemove();

        expectStock(11, 12);
    });

    it("should allow stock to reach zero", () => {
        const { clickRemove, expectStock } = setup();

        for (let index = 0; index < 10; index++) {
            clickRemove();
        }

        expectStock(0, 1);
    });

    it("should prevent negative stock without changing the previous value", () => {
        const { clickRemove, expectStock } = setup();

        for (let index = 0; index < 11; index++) {
            clickRemove();
        }

        expectStock(0, 1);
    });

    it("should reset current and previous stock to ten", () => {
        const { clickAdd, clickReset, expectStock } = setup();

        clickAdd();
        clickAdd();
        clickReset();

        expectStock(10, 10);
    });

    it("should continue tracking correctly after resetting", () => {
        const { clickAdd, clickReset, clickRemove, expectStock } = setup();

        clickAdd();
        clickReset();
        clickRemove();

        expectStock(9, 10);
    });
});
