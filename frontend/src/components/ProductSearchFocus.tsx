import { useRef } from "react";
import { Button } from "./Button";
export const ProductSearchFocus = () => {

    const inputRef = useRef<HTMLInputElement>(null)

    const focusSearch = () => {

        inputRef.current?.focus();

    }

    const clearSearch = () => {
        if (!inputRef.current) return;

        inputRef.current.value = "";
        inputRef.current.focus();
    };
    return (
        <div>
            <input type="text" ref={inputRef} placeholder="Search Products" />

            <Button label="Focus Search" onClick={focusSearch}></Button>
            <Button label="Clear Search" onClick={clearSearch}></Button>
        </div>
    );
};