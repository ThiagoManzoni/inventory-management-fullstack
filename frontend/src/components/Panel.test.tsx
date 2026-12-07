
import { describe, expect, it } from "vitest";
import { render, screen, within } from "@testing-library/react";
import { Panel } from "./Panel";

describe("Panel", () => {
    it("should display the provided title", () => {
        render(
            <Panel title="Products">
                <p>Product content</p>
            </Panel>
        );

        expect(
            screen.getByRole("heading", {
                level: 2,
                name: "Products"
            })
        ).toBeInTheDocument();
    });

    it("should render children correctly", () => {
        render(
            <Panel title="Create Product">
                <input placeholder="Product name" />
                <button>Create Product</button>
            </Panel>
        );

        expect(
            screen.getByPlaceholderText("Product name")
        ).toBeInTheDocument();

        expect(
            screen.getByRole("button", {
                name: "Create Product"
            })
        ).toBeInTheDocument();
    });

    it("should use a semantic section element", () => {
        const { container } = render(
            <Panel title="Products">
                <p>Product list</p>
            </Panel>
        );

        const section = container.querySelector("section");

        expect(section).not.toBeNull();
        expect(section?.tagName).toBe("SECTION");

        expect(
            within(section!).getByText("Product list")
        ).toBeInTheDocument();

        expect(
            within(section!).getByRole("heading", {
                level: 2,
                name: "Products"
            })
        ).toBeInTheDocument();
    });

    it("should update its title and children", () => {
        const { rerender } = render(
            <Panel title="Products">
                <p>First content</p>
            </Panel>
        );

        rerender(
            <Panel title="Inventory">
                <p>Updated content</p>
            </Panel>
        );

        expect(
            screen.getByRole("heading", { name: "Inventory" })
        ).toBeInTheDocument();

        expect(
            screen.getByText("Updated content")
        ).toBeInTheDocument();

        expect(
            screen.queryByText("First content")
        ).not.toBeInTheDocument();
    });
});
