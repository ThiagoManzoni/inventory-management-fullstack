
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { ProductRegistrationForm } from "./ProductRegistrationForm";

const submitMock = vi.fn<(data: {
    name: string;
    price: string;
    stock: string;
}) => Promise<void>>();

vi.mock("../hook/useAsyncSubmit", async () => {
    const React = await import("react");

    return {
        useAsyncSubmit: () => {
            const [isSubmitting, setIsSubmitting] = React.useState(false);
            const [isSuccess, setIsSuccess] = React.useState(false);
            const [error, setError] = React.useState<string | null>(null);

            const submit = async (data: {
                name: string;
                price: string;
                stock: string;
            }) => {
                setIsSubmitting(true);
                setIsSuccess(false);
                setError(null);

                try {
                    await submitMock(data);
                    setIsSuccess(true);
                } catch (caught) {
                    setError(
                        caught instanceof Error
                            ? caught.message
                            : "An unexpected error occurred"
                    );
                } finally {
                    setIsSubmitting(false);
                }
            };

            const resetStatus = () => {
                setIsSuccess(false);
                setError(null);
            };

            return {
                isSubmitting,
                isSuccess,
                error,
                submit,
                resetStatus
            };
        }
    };
});

const onProductCreated = vi.fn();

const renderForm = () => {
    return render(
        <ProductRegistrationForm onProductCreated={onProductCreated} />
    );
};

const fillValidForm = () => {
    fireEvent.change(screen.getByPlaceholderText("Insert name"), {
        target: { value: "Keyboard" }
    });

    fireEvent.change(screen.getByPlaceholderText("Insert price"), {
        target: { value: "150" }
    });

    fireEvent.change(screen.getByPlaceholderText("Insert stock"), {
        target: { value: "10" }
    });
};

describe("ProductRegistrationForm", () => {
    beforeEach(() => {
        vi.clearAllMocks();
        submitMock.mockReset();
        submitMock.mockResolvedValue(undefined);
    });

    it("should render empty fields", () => {
        renderForm();

        expect(screen.getByPlaceholderText("Insert name")).toHaveValue("");
        expect(screen.getByPlaceholderText("Insert price")).toHaveValue("");
        expect(screen.getByPlaceholderText("Insert stock")).toHaveValue("");
    });

    it("should not show success initially", () => {
        renderForm();

        expect(
            screen.queryByText("Product saved successfully")
        ).not.toBeInTheDocument();
    });

    it("should display required errors for empty fields", () => {
        renderForm();

        fireEvent.click(screen.getByRole("button", { name: "Submit Product" }));

        expect(screen.getByText("Product name is required")).toBeInTheDocument();
        expect(screen.getByText("Price is required")).toBeInTheDocument();
        expect(screen.getByText("Stock is required")).toBeInTheDocument();
    });

    it("should not submit invalid products", () => {
        renderForm();

        fireEvent.click(screen.getByRole("button", { name: "Submit Product" }));

        expect(submitMock).not.toHaveBeenCalled();
    });

    it("should submit valid product data", async () => {
        renderForm();

        fillValidForm();

        fireEvent.click(screen.getByRole("button", { name: "Submit Product" }));

        await waitFor(() => {
            expect(submitMock).toHaveBeenCalledExactlyOnceWith({
                name: "Keyboard",
                price: "150",
                stock: "10"
            });
        });
    });

    it("should show success after submission", async () => {
        renderForm();

        fillValidForm();

        fireEvent.click(screen.getByRole("button", { name: "Submit Product" }));

        expect(
            await screen.findByText("Product saved successfully")
        ).toBeInTheDocument();
    });

    it("should display submission errors", async () => {
        submitMock.mockRejectedValueOnce(new Error("Server unavailable"));

        renderForm();

        fillValidForm();

        fireEvent.click(screen.getByRole("button", { name: "Submit Product" }));

        expect(
            await screen.findByText("Server unavailable")
        ).toBeInTheDocument();

        expect(
            screen.queryByText("Product saved successfully")
        ).not.toBeInTheDocument();
    });

    it("should clear success when a field changes", async () => {
        renderForm();

        fillValidForm();

        fireEvent.click(screen.getByRole("button", { name: "Submit Product" }));

        await screen.findByText("Product saved successfully");

        fireEvent.change(screen.getByPlaceholderText("Insert name"), {
            target: { value: "Updated Keyboard" }
        });

        expect(
            screen.queryByText("Product saved successfully")
        ).not.toBeInTheDocument();
    });

    it("should clear fields and success after reset", async () => {
        renderForm();

        fillValidForm();

        fireEvent.click(screen.getByRole("button", { name: "Submit Product" }));

        await screen.findByText("Product saved successfully");

        fireEvent.click(screen.getByRole("button", { name: "Reset Form" }));

        expect(screen.getByPlaceholderText("Insert name")).toHaveValue("");
        expect(screen.getByPlaceholderText("Insert price")).toHaveValue("");
        expect(screen.getByPlaceholderText("Insert stock")).toHaveValue("");

        expect(
            screen.queryByText("Product saved successfully")
        ).not.toBeInTheDocument();
    });

    it("should allow zero stock", async () => {
        renderForm();

        fillValidForm();

        fireEvent.change(screen.getByPlaceholderText("Insert stock"), {
            target: { value: "0" }
        });

        fireEvent.click(screen.getByRole("button", { name: "Submit Product" }));

        await waitFor(() => {
            expect(submitMock).toHaveBeenCalledWith({
                name: "Keyboard",
                price: "150",
                stock: "0"
            });
        });
    });
});
