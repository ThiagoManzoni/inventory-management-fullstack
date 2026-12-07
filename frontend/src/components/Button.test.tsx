
import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { Button } from "./Button";

describe("Button", () => {
    it("should render the provided label", () => {
        render(<Button label="Retry" />);

        expect(
            screen.getByRole("button", { name: "Retry" })
        ).toBeInTheDocument();
    });

    it("should execute onClick when clicked", () => {
        const handleClick = vi.fn();

        render(
            <Button
                label="Retry"
                onClick={handleClick}
            />
        );

        fireEvent.click(
            screen.getByRole("button", { name: "Retry" })
        );

        expect(handleClick).toHaveBeenCalledTimes(1);
    });

    it("should use button as the default type", () => {
        render(<Button label="Cancel" />);

        expect(
            screen.getByRole("button", { name: "Cancel" })
        ).toHaveAttribute("type", "button");
    });

    it("should support submit type", () => {
        render(
            <Button
                label="Create Product"
                type="submit"
            />
        );

        expect(
            screen.getByRole("button", { name: "Create Product" })
        ).toHaveAttribute("type", "submit");
    });

    it("should support reset type", () => {
        render(
            <Button
                label="Reset"
                type="reset"
            />
        );

        expect(
            screen.getByRole("button", { name: "Reset" })
        ).toHaveAttribute("type", "reset");
    });

    it("should be disabled when disabled is true", () => {
        render(
            <Button
                label="Delete Product"
                disabled
            />
        );

        expect(
            screen.getByRole("button", { name: "Delete Product" })
        ).toBeDisabled();
    });

    it("should display loading label while loading", () => {
        render(
            <Button
                label="Create Product"
                loadingLabel="Creating product..."
                isLoading
            />
        );

        expect(
            screen.getByRole("button", {
                name: "Creating product..."
            })
        ).toBeInTheDocument();

        expect(
            screen.queryByRole("button", {
                name: "Create Product"
            })
        ).not.toBeInTheDocument();
    });

    it("should be disabled while loading", () => {
        render(
            <Button
                label="Save Changes"
                loadingLabel="Saving..."
                isLoading
            />
        );

        expect(
            screen.getByRole("button", { name: "Saving..." })
        ).toBeDisabled();
    });

    it("should use the default label when loadingLabel is missing", () => {
        render(
            <Button
                label="Processing"
                isLoading
            />
        );

        expect(
            screen.getByRole("button", { name: "Processing" })
        ).toBeDisabled();
    });

    it("should not execute onClick when disabled", () => {
        const handleClick = vi.fn();

        render(
            <Button
                label="Cancel"
                disabled
                onClick={handleClick}
            />
        );

        fireEvent.click(
            screen.getByRole("button", { name: "Cancel" })
        );

        expect(handleClick).not.toHaveBeenCalled();
    });

    it("should not execute onClick while loading", () => {
        const handleClick = vi.fn();

        render(
            <Button
                label="Confirm Delete"
                loadingLabel="Deleting..."
                isLoading
                onClick={handleClick}
            />
        );

        fireEvent.click(
            screen.getByRole("button", { name: "Deleting..." })
        );

        expect(handleClick).not.toHaveBeenCalled();
    });

    it("should update its appearance when loading changes", () => {
        const { rerender } = render(
            <Button
                label="Save Changes"
                loadingLabel="Saving..."
                isLoading={false}
            />
        );

        expect(
            screen.getByRole("button", { name: "Save Changes" })
        ).toBeEnabled();

        rerender(
            <Button
                label="Save Changes"
                loadingLabel="Saving..."
                isLoading={true}
            />
        );

        expect(
            screen.getByRole("button", { name: "Saving..." })
        ).toBeDisabled();
    });
});
