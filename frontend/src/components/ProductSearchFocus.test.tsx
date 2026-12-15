
import { describe, expect, it } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { ProductSearchFocus } from "./ProductSearchFocus";

describe("ProductSearchFocus", () => {
    it("should render the search input", () => {
        render(<ProductSearchFocus />);

        expect(
            screen.getByPlaceholderText("Search Products")
        ).toBeInTheDocument();
    });

    it("should render focus and clear buttons", () => {
        render(<ProductSearchFocus />);

        expect(
            screen.getByRole("button", { name: "Focus Search" })
        ).toBeInTheDocument();

        expect(
            screen.getByRole("button", { name: "Clear Search" })
        ).toBeInTheDocument();
    });

    it("should focus the input when clicking Focus Search", () => {
        render(<ProductSearchFocus />);

        const input = screen.getByPlaceholderText("Search Products");

        fireEvent.click(
            screen.getByRole("button", { name: "Focus Search" })
        );

        expect(input).toHaveFocus();
    });

    it("should clear the input when clicking Clear Search", () => {
        render(<ProductSearchFocus />);

        const input = screen.getByPlaceholderText("Search Products");

        fireEvent.change(input, {
            target: { value: "Laptop" }
        });

        expect(input).toHaveValue("Laptop");

        fireEvent.click(
            screen.getByRole("button", { name: "Clear Search" })
        );

        expect(input).toHaveValue("");
    });

    it("should focus the input after clearing it", () => {
        render(<ProductSearchFocus />);

        const input = screen.getByPlaceholderText("Search Products");

        fireEvent.change(input, {
            target: { value: "Keyboard" }
        });

        fireEvent.click(
            screen.getByRole("button", { name: "Clear Search" })
        );

        expect(input).toHaveValue("");
        expect(input).toHaveFocus();
    });
});
