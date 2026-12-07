
import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { ErrorMessage } from "./ErrorMessage";

describe("ErrorMessage", () => {
    it("should display the provided error message", () => {
        render(<ErrorMessage message="Failed to create product" />);

        expect(
            screen.getByText("Failed to create product")
        ).toBeInTheDocument();
    });

    it("should render an accessible alert", () => {
        render(<ErrorMessage message="Product not found" />);

        expect(screen.getByRole("alert")).toHaveTextContent(
            "Product not found"
        );
    });

    it("should update the message when props change", () => {
        const { rerender } = render(
            <ErrorMessage message="Initial error" />
        );

        rerender(<ErrorMessage message="Updated error" />);

        expect(screen.getByRole("alert")).toHaveTextContent(
            "Updated error"
        );

        expect(
            screen.queryByText("Initial error")
        ).not.toBeInTheDocument();
    });
});
