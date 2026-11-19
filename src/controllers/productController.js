const productsService = require("../services/productService")

const createProduct = async (req , res , next) => {
    try {
        const product = await productsService.createProduct(req.body);

        res.status(201).json(product);
    } catch (error) {
        next(error)
    }
}

module.exports = {
    createProduct
}