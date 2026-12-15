
import { describe, expect, it } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { InteractionTracker } from "./InteractionTracker";

const setup = () => {
    render(<InteractionTracker />);

    const register = () => {
        fireEvent.click(
            screen.getByRole("button", { name: "Register Interaction" })
        );
    };

    const showTotal = () => {
        fireEvent.click(
            screen.getByRole("button", { name: "Show Total" })
        );
    };

    const reset = () => {
        fireEvent.click(
            screen.getByRole("button", { name: "Reset Interactions" })
        );
    };

    return { register, showTotal, reset };
};

describe("InteractionTracker", () => {
    it("should display the initial message", () => {
        setup();

        expect(
            screen.getByText("Not checked yet")
        ).toBeInTheDocument();
    });

    it("should display zero when checking without interactions", () => {
        const { showTotal } = setup();

        showTotal();

        expect(screen.getByText("0")).toBeInTheDocument();
    });

    it("should count registered interactions", () => {
        const { register, showTotal } = setup();

        register();
        register();
        register();

        showTotal();

        expect(screen.getByText("3")).toBeInTheDocument();
    });

    it("should not update the displayed total when registering", () => {
        const { register, showTotal } = setup();

        register();
        register();

        showTotal();

        expect(screen.getByText("2")).toBeInTheDocument();

        register();

        expect(screen.getByText("2")).toBeInTheDocument();
        expect(screen.queryByText("3")).not.toBeInTheDocument();
    });

    it("should update the total only when requested", () => {
        const { register, showTotal } = setup();

        register();
        register();

        showTotal();

        register();
        register();

        expect(screen.getByText("2")).toBeInTheDocument();

        showTotal();

        expect(screen.getByText("4")).toBeInTheDocument();
    });

    it("should reset interactions and hide the previous total", () => {
        const { register, showTotal, reset } = setup();

        register();
        register();

        showTotal();

        reset();

        expect(
            screen.getByText("Not checked yet")
        ).toBeInTheDocument();

        expect(screen.queryByText("2")).not.toBeInTheDocument();
    });

    it("should start counting from zero after resetting", () => {
        const { register, showTotal, reset } = setup();

        register();
        register();
        register();

        reset();

        register();

        showTotal();

        expect(screen.getByText("1")).toBeInTheDocument();
    });
});
