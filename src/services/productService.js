const productRepository = require("../repositories/productRepository");

const createProduct = async (productData) => {
    if (typeof productData.name !== "string" || productData.name.trim() === "") {
        throw new Error("Invalid name");
    }

    if (!Number.isFinite(productData.price) || productData.price <= 0) {
        throw new Error("Invalid price");
    }

    const product = await productRepository.createProduct(productData);

    return product;
};

module.exports = {
    createProduct
};