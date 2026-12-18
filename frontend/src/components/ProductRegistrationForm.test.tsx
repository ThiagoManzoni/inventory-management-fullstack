
import { describe, expect, it } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { ProductRegistrationForm } from "./ProductRegistrationForm";

const setup = () => {
    render(<ProductRegistrationForm />);

    const changeField = (placeholder: string, value: string) => {
        fireEvent.change(screen.getByPlaceholderText(placeholder), {
            target: { value }
        });
    };

    const submit = () => {
        fireEvent.click(
            screen.getByRole("button", { name: "Submit Product" })
        );
    };

    const reset = () => {
        fireEvent.click(
            screen.getByRole("button", { name: "Reset Form" })
        );
    };

    const fillValidForm = () => {
        changeField("Insert name", "Keyboard");
        changeField("Insert price", "150");
        changeField("Insert stock", "10");
    };

    return { changeField, submit, reset, fillValidForm };
};

describe("ProductRegistrationForm", () => {
    it("should initialize with empty fields", () => {
        setup();

        expect(screen.getByPlaceholderText("Insert name")).toHaveValue("");
        expect(screen.getByPlaceholderText("Insert price")).toHaveValue("");
        expect(screen.getByPlaceholderText("Insert stock")).toHaveValue("");
    });

    it("should not display success before submitting", () => {
        setup();

        expect(
            screen.queryByText("Product validated successfully")
        ).not.toBeInTheDocument();
    });

    it("should display required errors when submitting an empty form", () => {
        const { submit } = setup();

        submit();

        expect(screen.getByText("Product name is required")).toBeInTheDocument();
        expect(screen.getByText("Price is required")).toBeInTheDocument();
        expect(screen.getByText("Stock is required")).toBeInTheDocument();
    });

    it("should display validation errors for invalid fields", () => {
        const { changeField, submit } = setup();

        changeField("Insert name", "AB");
        changeField("Insert price", "-10");
        changeField("Insert stock", "2.5");

        submit();

        expect(
            screen.getByText("Name must contain at least 3 characters")
        ).toBeInTheDocument();

        expect(
            screen.getByText("Price must be greater than zero")
        ).toBeInTheDocument();

        expect(
            screen.getByText("Stock must be a non-negative integer")
        ).toBeInTheDocument();
    });

    it("should display success after submitting valid data", () => {
        const { fillValidForm, submit } = setup();

        fillValidForm();
        submit();

        expect(
            screen.getByText("Product validated successfully")
        ).toBeInTheDocument();
    });

    it("should accept zero stock", () => {
        const { changeField, submit } = setup();

        changeField("Insert name", "Mouse");
        changeField("Insert price", "100");
        changeField("Insert stock", "0");

        submit();

        expect(
            screen.getByText("Product validated successfully")
        ).toBeInTheDocument();
    });

    it("should hide success when a field changes", () => {
        const { fillValidForm, changeField, submit } = setup();

        fillValidForm();
        submit();

        changeField("Insert price", "200");

        expect(
            screen.queryByText("Product validated successfully")
        ).not.toBeInTheDocument();
    });

    it("should clear all fields when resetting", () => {
        const { fillValidForm, reset } = setup();

        fillValidForm();
        reset();

        expect(screen.getByPlaceholderText("Insert name")).toHaveValue("");
        expect(screen.getByPlaceholderText("Insert price")).toHaveValue("");
        expect(screen.getByPlaceholderText("Insert stock")).toHaveValue("");
    });

    it("should clear validation errors when resetting", () => {
        const { submit, reset } = setup();

        submit();
        reset();

        expect(screen.queryByText("Product name is required")).not.toBeInTheDocument();
        expect(screen.queryByText("Price is required")).not.toBeInTheDocument();
        expect(screen.queryByText("Stock is required")).not.toBeInTheDocument();
    });

    it("should hide success when resetting", () => {
        const { fillValidForm, submit, reset } = setup();

        fillValidForm();
        submit();
        reset();

        expect(
            screen.queryByText("Product validated successfully")
        ).not.toBeInTheDocument();
    });

    it("should allow successful submission after fixing invalid data", () => {
        const { changeField, submit } = setup();

        submit();

        changeField("Insert name", "Monitor");
        changeField("Insert price", "500");
        changeField("Insert stock", "4");

        submit();

        expect(
            screen.getByText("Product validated successfully")
        ).toBeInTheDocument();

        expect(screen.queryByText("Product name is required")).not.toBeInTheDocument();
        expect(screen.queryByText("Price is required")).not.toBeInTheDocument();
        expect(screen.queryByText("Stock is required")).not.toBeInTheDocument();
    });
});
