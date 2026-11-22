const productsService = require("../services/productService")

const createProduct = async (req , res , next) => {
    try {
        const product = await productsService.createProduct(req.body);

        res.status(201).json(product);
    } catch (error) {
        next(error)
    }
}

const getAllProducts = async (req , res, next) => {
    try {
        const products = await productsService.getAllProducts();

        res.status(200).json(products)
    } catch (error) {
        next(error)
    }
}

const getFiltredProductsById = async (req , res , next) => {
    try {
       const id = Number(req.params.id);

       const product = await productsService.getFiltredProductsById(id);

       res.status(200).json(product);
       
    } catch (error) {
        next(error)
    }
}

const updateProduct = async (req, res, next) => {
    try {

        const id = Number(req.params.id);
        const price = req.body.price;

        const product = await productsService.updateProduct(id , price)

        res.status(200).json(product)
    } catch (error) {
        next(error)
    }
}

const deleteProduct = async (req, res, next) => {
    try {
        const id = Number(req.params.id)

        const product = await productsService.deleteProduct(id);

        res.status(204).send();
    }catch(error) {
        next(error)
    }
}

module.exports = {
    createProduct,
    getAllProducts,
    updateProduct,
    deleteProduct,
    getFiltredProductsById,
}