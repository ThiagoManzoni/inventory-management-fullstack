
import { describe, expect, it } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { ViewProvider } from "../context/ViewProvider";
import { ViewSelector } from "./ViewSelector";

const renderViewSelector = () => {
    return render(
        <ViewProvider>
            <ViewSelector />
        </ViewProvider>
    );
};

describe("ViewSelector", () => {
    it("should display grid as the initial view", () => {
        renderViewSelector();

        expect(
            screen.getByText("Current view: grid")
        ).toBeInTheDocument();

        expect(
            screen.getByRole("button", { name: "Grid View" })
        ).toBeInTheDocument();

        expect(
            screen.getByRole("button", { name: "List View" })
        ).toBeInTheDocument();
    });

    it("should switch to list view", () => {
        renderViewSelector();

        fireEvent.click(
            screen.getByRole("button", { name: "List View" })
        );

        expect(
            screen.getByText("Current view: list")
        ).toBeInTheDocument();
    });

    it("should switch back to grid view", () => {
        renderViewSelector();

        fireEvent.click(
            screen.getByRole("button", { name: "List View" })
        );

        fireEvent.click(
            screen.getByRole("button", { name: "Grid View" })
        );

        expect(
            screen.getByText("Current view: grid")
        ).toBeInTheDocument();
    });
});
