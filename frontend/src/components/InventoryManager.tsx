import { useState } from "react";
import { useInventory } from "../hook/useInventory";
import { Button } from "./Button";

export const InventoryManager = () => {

    const [quantity, setQuantity] = useState<number>(0)

    const {
        stock,
        reserved,
        lastAction,
        addStock,
        removeStock,
        resetStock,
        reserveStock,
        releaseStock,
    } = useInventory()

    return (

        <div>
            <h2>Stock : {stock}</h2>

            <h2>Reserved : {reserved}</h2>

            <h2>Last Action: {lastAction ?? "None"}</h2>

            <input type="number" value={quantity} placeholder="Enter quantity" onChange={(event) => setQuantity(Number(event.target.value))} />

            <Button label="Add Stock" onClick={() => addStock(quantity)}></Button>
            <Button label="Remove Stock" onClick={() => removeStock(quantity)}></Button>
            <Button label="Reserve Stock" onClick={() => reserveStock(quantity)}></Button>
            <Button label="Release Stock" onClick={() => releaseStock(quantity)}></Button>
            <Button label="Reset Stock" onClick={() => resetStock()}></Button>
        </div>
    );
};