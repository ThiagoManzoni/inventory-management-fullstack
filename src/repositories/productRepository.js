const pool = require ("../config/database")

const createProduct = async (productData) => {
    const result = await pool.query("INSERT INTO products(name, price) VALUES ($1 , $2) RETURNING *" , [productData.name , productData.price])

    return result.rows[0];

}

const getAllProducts = async (limit,offset , search) => {

    const searchPattern = `%${search}%`;

    const products = await pool.query("SELECT * FROM products WHERE name ILIKE $1 ORDER BY id LIMIT $2 OFFSET $3" , [searchPattern,limit,offset])
    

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

const countProducts = async (search) => {

    const searchPattern = `%${search}%`

    const totalProducts = await pool.query("SELECT COUNT (*)::int AS total FROM products WHERE name ILIKE $1" , [searchPattern])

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