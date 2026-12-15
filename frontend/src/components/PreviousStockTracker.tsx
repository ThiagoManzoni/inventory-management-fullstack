import { useState , useRef } from "react";
import { Button } from "./Button";
export const PreviousStockTracker = () => {

    const [stock , setStock] = useState<number>(10)
    const previousStock = useRef<number>(10)

    const addStock = () => {
        previousStock.current = stock

        setStock((previous) => previous + 1)
    }

    const removeStock = () => {

        if (stock > 0) {
            previousStock.current = stock
            setStock((previous) => previous - 1)
        }

    }

    const resetStock = () => {
        previousStock.current = 10
        setStock(10)
    }
  return (
    <div>
        <Button label="Add Stock" onClick={addStock}></Button>

        <Button label="Remove Stock" onClick={removeStock}></Button>

        <Button label="Reset Stock" onClick={resetStock}></Button>

        <p>Previous Stock : {previousStock.current}</p>

        <p>Current Stock : {stock}</p>
    </div>
  );
};