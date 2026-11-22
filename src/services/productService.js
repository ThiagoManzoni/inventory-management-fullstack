const productRepository = require("../repositories/productRepository");
const productValidator = require("../validators/productValidator")


const createProduct = async (productData) => {
    
    productValidator.validateName(productData.name);

    productValidator.validatePrice(productData.price)

    const product = await productRepository.createProduct(productData);

    return product;
};

const getAllProducts = async () => {
    const product = await productRepository.getAllProducts();

    return product;
}

const getFiltredProductsById = async (id) => {
    productValidator.validateId(id);

    const product = await productRepository.getFiltredProductsById(id);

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
    getFiltredProductsById
};