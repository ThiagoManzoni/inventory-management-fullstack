const pool = require ("../config/database")

const createProduct = async (productData) => {
    const result = await pool.query("INSERT INTO products(name, price) VALUES ($1 , $2) RETURNING *" , [productData.name , productData.price])

    return result.rows[0];

}

const getAllProducts = async (limit,offset) => {
    const products = await pool.query("SELECT * FROM products ORDER BY id LIMIT $1 OFFSET $2" , [limit,offset])
    

    return products.rows;
}

const getProductsById = async (id) => {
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

const countProducts = async () => {
    const totalProducts = await pool.query("SELECT COUNT (*)::int AS total FROM products")

    return totalProducts.rows[0].total;
};

module.exports = {
    createProduct,
    getAllProducts,
    updateProduct,
    deleteProduct,
    getProductsById,
    countProducts,
};