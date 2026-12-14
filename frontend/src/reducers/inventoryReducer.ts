export type InventoryState = {
    stock: number,
    reserved: number,
    lastAction: string | null,
}

export const initialInventoryState: InventoryState = {
    stock: 10,
    reserved: 0,
    lastAction: null,
}

export type InventoryAction =
    | { type: "addStock"; payload: number }
    | { type: "removeStock"; payload: number }
    | { type: "reserveStock"; payload: number }
    | { type: "releaseStock"; payload: number }
    | { type: "resetStock" };


const isValidQuantity = (quantity: number): boolean => {
    return Number.isSafeInteger(quantity) && quantity > 0;
};


export const inventoryReducer = (state: InventoryState, action: InventoryAction): InventoryState => {

    switch (action.type) {

        case "addStock":

            if (!isValidQuantity(action.payload) || !Number.isSafeInteger(state.stock + action.payload)) {
                return state;
            }

            return {
                ...state,
                stock: state.stock + action.payload,
                lastAction: "addStock"
            }

        case "removeStock":

            if (!isValidQuantity(action.payload) || action.payload > state.stock) {
                return state;
            }

            return {
                ...state,
                stock: state.stock - action.payload,
                lastAction: "removeStock"
            }
        case "reserveStock":

            if (!isValidQuantity(action.payload)  || action.payload > state.stock || !Number.isSafeInteger(state.reserved + action.payload)) {
                return state;
            }

            return {
                ...state,
                stock: state.stock - action.payload,
                reserved: state.reserved + action.payload,
                lastAction: "reserveStock"
            }
        case "releaseStock":

            if (!isValidQuantity(action.payload)  || action.payload > state.reserved || !Number.isSafeInteger(state.stock + action.payload)) {
                return state;
            }

            return {
                ...state,
                stock: state.stock + action.payload,
                reserved: state.reserved - action.payload,
                lastAction: "releaseStock",
            }
        case "resetStock":
            return initialInventoryState
    }
}
