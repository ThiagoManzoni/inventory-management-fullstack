const productRepository = require("../repositories/productRepository");
const AppError = require("../errors/AppError");

const createProduct = async (productData) => {
    if (typeof productData.name !== "string" || productData.name.trim() === "") {
        throw new AppError("Invalid name" , 400)
    }

    if (!Number.isFinite(productData.price) || productData.price <= 0) {
        throw new AppError("Invalid price" , 400)
    }

    const product = await productRepository.createProduct(productData);

    return product;
};

const getAllProducts = async () => {
    const product = await productRepository.getAllProducts();

    return product;
}

const updateProduct = async (id, newPrice) => {

    if (!Number.isInteger(id) || id <= 0) {
        throw new AppError("Invalid id" , 400)
    }
    if (!Number.isFinite(newPrice) || newPrice <= 0) {
        throw new AppError("Invalid price" , 400)
    }
    const product = await productRepository.updateProduct(id, newPrice);

    if (typeof product === "undefined") {
       throw new AppError("Product not found" , 404)
    }

    return product
}

const deleteProduct = async (id) => {

    if (!Number.isInteger(id) || id <= 0) {
        throw new AppError("Invalid id" , 400)
    }

    const product = await productRepository.deleteProduct(id);

    if (!product) {
        throw new AppError("Product not found" , 404)
    }

    return product
}

module.exports = {
    createProduct,
    getAllProducts,
    updateProduct,
    deleteProduct
};