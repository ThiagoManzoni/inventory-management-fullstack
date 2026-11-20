const AppError = require("../errors/AppError")

const validateId = (id) => {
    if (!Number.isInteger(id) || id <= 0) {
        throw new AppError("Invalid id" , 400)
    }
}

const validatePrice = (price) => {
    if (!Number.isFinite(price) || price <= 0) {
        throw new AppError("Invalid price" , 400)
    }
}

const validateName = (name) => {
    if (typeof name !== "string" || name.trim() === "") {
        throw new AppError("Invalid name" , 400)
    }
}

const validateProduct = (product) => {
    if (!product) {
        throw new AppError("Product not found" , 404)
    }
}

module.exports = {
    validateId,
    validatePrice,
    validateName,
    validateProduct,
}