import type { ReactNode } from "react";
import { useState } from "react";
import { ViewContext } from "./ViewContext";
import type { ViewMode } from "./ViewContext";
export type ViewProviderProps = {
    children : ReactNode
}

export const ViewProvider = ({children} : ViewProviderProps) => {
    const [viewMode , setViewMode] = useState<ViewMode>("grid")

    const changeViewMode = (viewMode : ViewMode) => {
        setViewMode(viewMode)
    }

    return (
        <ViewContext.Provider value={{viewMode , changeViewMode}}>
            {children}
        </ViewContext.Provider>
    )
}
