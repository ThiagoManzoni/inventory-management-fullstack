import type { ReactNode } from "react";

type PanelProp = {
    children : ReactNode,
    title : string,
}

export const Panel = ({children , title}: PanelProp) => {
    return (
        <section>
            <h2>{title}</h2>

           <div>
            {children}
           </div>
           
        </section>
    )
}