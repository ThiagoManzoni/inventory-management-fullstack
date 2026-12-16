
import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { DebouncedSearch } from "./DebouncedSearch";

describe("DebouncedSearch", () => {
    beforeEach(() => {
        vi.useFakeTimers();
    });

    afterEach(() => {
        vi.clearAllTimers();
        vi.useRealTimers();
    });

    const setup = () => {
        render(<DebouncedSearch />);

        const input = screen.getByPlaceholderText("Search products");

        const changeSearch = (value: string) => {
            fireEvent.change(input, {
                target: { value }
            });
        };

        const advanceTime = (milliseconds: number) => {
            act(() => {
                vi.advanceTimersByTime(milliseconds);
            });
        };

        return { input, changeSearch, advanceTime };
    };

    it("should render the search input", () => {
        const { input } = setup();

        expect(input).toBeInTheDocument();
        expect(input).toHaveValue("");
    });

    it("should display empty values initially", () => {
        setup();

        expect(screen.getByText("Current Search: Empty")).toBeInTheDocument();
        expect(screen.getByText("Debounced Search: Empty")).toBeInTheDocument();
    });

    it("should update the current search immediately", () => {
        const { changeSearch } = setup();

        changeSearch("Mouse");

        expect(screen.getByText("Current Search: Mouse")).toBeInTheDocument();
        expect(screen.getByText("Debounced Search: Empty")).toBeInTheDocument();
    });

    it("should not update the debounced search before 500 milliseconds", () => {
        const { changeSearch, advanceTime } = setup();

        changeSearch("Keyboard");

        advanceTime(499);

        expect(screen.getByText("Current Search: Keyboard")).toBeInTheDocument();
        expect(screen.getByText("Debounced Search: Empty")).toBeInTheDocument();
    });

    it("should update the debounced search after 500 milliseconds", () => {
        const { changeSearch, advanceTime } = setup();

        changeSearch("Monitor");

        advanceTime(500);

        expect(screen.getByText("Debounced Search: Monitor")).toBeInTheDocument();
    });

    it("should restart the timer when the user continues typing", () => {
        const { changeSearch, advanceTime } = setup();

        changeSearch("Re");

        advanceTime(300);

        changeSearch("React");

        advanceTime(200);

        expect(screen.getByText("Debounced Search: Empty")).toBeInTheDocument();

        advanceTime(300);

        expect(screen.getByText("Debounced Search: React")).toBeInTheDocument();
    });

    it("should preserve the previous debounced value while clearing the input", () => {
        const { changeSearch, advanceTime } = setup();

        changeSearch("Mouse");

        advanceTime(500);

        changeSearch("");

        expect(screen.getByText("Current Search: Empty")).toBeInTheDocument();
        expect(screen.getByText("Debounced Search: Mouse")).toBeInTheDocument();
    });

    it("should update the debounced value after clearing the input", () => {
        const { changeSearch, advanceTime } = setup();

        changeSearch("Mouse");

        advanceTime(500);

        changeSearch("");

        advanceTime(500);

        expect(screen.getByText("Current Search: Empty")).toBeInTheDocument();
        expect(screen.getByText("Debounced Search: Empty")).toBeInTheDocument();
    });

    it("should keep the input editable", () => {
        const { input, changeSearch, advanceTime } = setup();

        changeSearch("Laptop");

        expect(input).toHaveValue("Laptop");

        advanceTime(500);

        changeSearch("Tablet");

        expect(input).toHaveValue("Tablet");
        expect(screen.getByText("Debounced Search: Laptop")).toBeInTheDocument();
    });
});
