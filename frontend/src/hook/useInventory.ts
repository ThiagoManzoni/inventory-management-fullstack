import { useReducer } from "react";
import { inventoryReducer, initialInventoryState } from "../reducers/inventoryReducer";

export const useInventory = () => {
    const [state, dispatch] = useReducer(inventoryReducer, initialInventoryState)

    const addStock = (quantity: number) => {
        dispatch({ type: "addStock", payload: quantity })
    }

    const removeStock = (quantity: number) => {
        dispatch({ type: "removeStock", payload: quantity })
    }

    const reserveStock = (quantity: number) => {
        dispatch({ type: "reserveStock", payload: quantity })
    }

    const releaseStock = (quantity: number) => {
        dispatch({ type: "releaseStock", payload: quantity })
    }

    const resetStock = () => {
        dispatch({ type: "resetStock"})
    }

    return {
        stock: state.stock,
        reserved: state.reserved,
        lastAction: state.lastAction,
        addStock,
        removeStock,
        resetStock,
        reserveStock,
        releaseStock,
    }
};