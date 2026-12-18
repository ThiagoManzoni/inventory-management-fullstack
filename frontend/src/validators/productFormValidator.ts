export type ProductFormData = {
    name: string,
    price: string,
    stock: string,
}

export type ProductFormErrors = {
    name: string | null;
    price: string | null;
    stock: string | null;
}

export const validateProductForm = (data: ProductFormData): ProductFormErrors => {
    let nameError  : string | null = null ;
    let priceError : string | null = null;
    let stockError : string | null = null;

    const numericPrice = Number(data.price);

    if (data.name.trim() === "") {
       nameError = "Product name is required"
    } else if (data.name.trim().length < 3) {
        nameError = "Name must contain at least 3 characters"
    }

    if (data.price.trim() === "") {
        priceError = "Price is required"
    } else if (!Number.isFinite(numericPrice) || numericPrice <= 0) {
        priceError = "Price must be greater than zero"
    }

    if (data.stock.trim() === "") {
        stockError = "Stock is required"
    } else if (!Number.isSafeInteger(Number(data.stock)) || Number(data.stock) < 0) {
        stockError = "Stock must be a non-negative integer"
    }

    return {
        name : nameError,
        price : priceError,
        stock : stockError
    }
};