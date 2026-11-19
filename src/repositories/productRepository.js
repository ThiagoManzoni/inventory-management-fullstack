const pool = require ("../config/database")

const createProduct = async (productData) => {
    const result = await pool.query("INSERT INTO products(name, price) VALUES ($1 , $2) RETURNING *" , [productData.name , productData.price])

    return result.rows[0];

}

module.exports = {
    createProduct
};