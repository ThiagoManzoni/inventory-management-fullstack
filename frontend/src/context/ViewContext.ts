import { createContext } from "react";

export type ViewMode = "grid" | "list";

export type ViewContextValue = {
    viewMode: ViewMode;
    changeViewMode: (value: ViewMode) => void;
};

export const ViewContext = createContext<ViewContextValue | undefined>(undefined);