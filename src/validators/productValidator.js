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

const validatePage = (page) => {

    if (!Number.isInteger(page) || page <= 0) {
        throw new AppError("Invalid page" , 400)
    }

}

const validateLimit = (limit) => {
    if (!Number.isInteger(limit) || (limit < 1 || limit > 100 )) {
        throw new AppError("Invalid limit" , 400)
    }
}

const validateSearch = (search) => {
    if (typeof search !== "string") {
        throw new AppError("Invalid search", 400)
    }
};

module.exports = {
    validateId,
    validatePrice,
    validateName,
    validateProduct,
    validatePage,
    validateLimit,
    validateSearch
}