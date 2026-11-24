const productRepository = require("../repositories/productRepository");
const productValidator = require("../validators/productValidator")


const createProduct = async (productData) => {

    productValidator.validateName(productData.name);

    productValidator.validatePrice(productData.price)

    const product = await productRepository.createProduct(productData);

    return product;
};

const getAllProducts = async (page, limit) => {
    productValidator.validatePage(page);
    productValidator.validateLimit(limit);

    const offset = (page - 1) * limit;

    const products = await productRepository.getAllProducts(limit, offset);
    const total = await productRepository.countProducts();

    const totalPages = Math.ceil(total / limit);

    return {
        data: products,
        pagination: {
            page,
            limit,
            total,
            totalPages,
            hasNextPage: page < totalPages,
            hasPreviousPage: page > 1
        }
    };
};

const getProductsById = async (id) => {
    productValidator.validateId(id);

    const product = await productRepository.getProductsById(id);

    productValidator.validateProduct(product)

    return product;
}

const updateProduct = async (id, newPrice) => {

    productValidator.validateId(id);
    productValidator.validatePrice(newPrice);

    const product = await productRepository.updateProduct(id, newPrice);

    productValidator.validateProduct(product);

    return product
}

const deleteProduct = async (id) => {

    productValidator.validateId(id);

    const product = await productRepository.deleteProduct(id);

    productValidator.validateProduct(product);

    return product
}

module.exports = {
    createProduct,
    getAllProducts,
    updateProduct,
    deleteProduct,
    getProductsById,
};