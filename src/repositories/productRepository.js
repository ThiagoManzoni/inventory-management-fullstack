const pool = require ("../config/database")

const createProduct = async (productData) => {
    const result = await pool.query("INSERT INTO products(name, price) VALUES ($1 , $2) RETURNING *" , [productData.name , productData.price])

    return result.rows[0];

}

const getAllProducts = async () => {
    const products = await pool.query("SELECT * FROM products ORDER BY id")

    return products.rows;
}

const getFiltredProductsById = async (id) => {
    const product = await pool.query("SELECT * FROM products WHERE id = $1" , [id])

    return product.rows[0];
}

const updateProduct = async (id , newPrice) => {
    const result = await pool.query("UPDATE products SET price = $1 WHERE id = $2 RETURNING *" , [newPrice, id])

    return result.rows[0];
}

const deleteProduct = async (id) => {
    const result = await pool.query("DELETE FROM products WHERE id = $1 RETURNING *" , [id])

    return result.rows[0];
}

module.exports = {
    createProduct,
    getAllProducts,
    updateProduct,
    deleteProduct,
    getFiltredProductsById,
};