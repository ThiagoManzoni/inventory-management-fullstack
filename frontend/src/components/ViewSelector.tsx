
import { useView } from "../hook/useView";
import { Button } from "./Button";

export const ViewSelector = () => {
    const { viewMode, changeViewMode } = useView();

    return (
        <div>
            <p>Current view: {viewMode}</p>

            <Button
                label="Grid View"
                onClick={() => changeViewMode("grid")}
            />

            <Button
                label="List View"
                onClick={() => changeViewMode("list")}
            />
        </div>
    );
};
