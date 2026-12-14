
import { describe, expect, it } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { InventoryManager } from "./InventoryManager";

const renderInventoryManager = () => {
    render(<InventoryManager />);

    const quantityInput = screen.getByPlaceholderText(
        "Enter quantity"
    );

    const changeQuantity = (quantity: string) => {
        fireEvent.change(quantityInput, {
            target: { value: quantity }
        });
    };

    const clickAction = (label: string) => {
        fireEvent.click(
            screen.getByRole("button", { name: label })
        );
    };

    return {
        changeQuantity,
        clickAction
    };
};

describe("InventoryManager", () => {
    it("should display the initial inventory", () => {
        renderInventoryManager();

        expect(screen.getByText("Stock : 10")).toBeInTheDocument();
        expect(screen.getByText("Reserved : 0")).toBeInTheDocument();
        expect(screen.getByText("Last Action: None")).toBeInTheDocument();
    });

    it("should add stock", () => {
        const { changeQuantity, clickAction } = renderInventoryManager();

        changeQuantity("5");
        clickAction("Add Stock");

        expect(screen.getByText("Stock : 15")).toBeInTheDocument();
        expect(screen.getByText("Last Action: addStock")).toBeInTheDocument();
    });

    it("should remove stock", () => {
        const { changeQuantity, clickAction } = renderInventoryManager();

        changeQuantity("3");
        clickAction("Remove Stock");

        expect(screen.getByText("Stock : 7")).toBeInTheDocument();
        expect(screen.getByText("Last Action: removeStock")).toBeInTheDocument();
    });

    it("should reserve stock", () => {
        const { changeQuantity, clickAction } = renderInventoryManager();

        changeQuantity("4");
        clickAction("Reserve Stock");

        expect(screen.getByText("Stock : 6")).toBeInTheDocument();
        expect(screen.getByText("Reserved : 4")).toBeInTheDocument();
        expect(screen.getByText("Last Action: reserveStock")).toBeInTheDocument();
    });

    it("should release reserved stock", () => {
        const { changeQuantity, clickAction } = renderInventoryManager();

        changeQuantity("4");
        clickAction("Reserve Stock");

        changeQuantity("2");
        clickAction("Release Stock");

        expect(screen.getByText("Stock : 8")).toBeInTheDocument();
        expect(screen.getByText("Reserved : 2")).toBeInTheDocument();
        expect(screen.getByText("Last Action: releaseStock")).toBeInTheDocument();
    });

    it("should reject removing more stock than available", () => {
        const { changeQuantity, clickAction } = renderInventoryManager();

        changeQuantity("20");
        clickAction("Remove Stock");

        expect(screen.getByText("Stock : 10")).toBeInTheDocument();
        expect(screen.getByText("Last Action: None")).toBeInTheDocument();
    });

    it("should reject invalid quantities", () => {
        const { changeQuantity, clickAction } = renderInventoryManager();

        changeQuantity("-5");
        clickAction("Add Stock");

        expect(screen.getByText("Stock : 10")).toBeInTheDocument();
        expect(screen.getByText("Last Action: None")).toBeInTheDocument();
    });

    it("should reset the inventory", () => {
        const { changeQuantity, clickAction } = renderInventoryManager();

        changeQuantity("5");
        clickAction("Add Stock");

        clickAction("Reset Stock");

        expect(screen.getByText("Stock : 10")).toBeInTheDocument();
        expect(screen.getByText("Reserved : 0")).toBeInTheDocument();
        expect(screen.getByText("Last Action: None")).toBeInTheDocument();
    });

    it("should keep the quantity input editable", () => {
        const { changeQuantity, clickAction } = renderInventoryManager();

        const input = screen.getByPlaceholderText("Enter quantity");

        changeQuantity("5");
        clickAction("Add Stock");

        expect(input).toHaveValue(5);

        changeQuantity("3");

        expect(input).toHaveValue(3);
    });
});
