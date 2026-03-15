// AquaSupply Pro - Product Model
const { pool } = require('../config/db');

const Product = {
    /** Get all products with optional search */
    async findAll({ search = '', status = '' }) {
        let query = 'SELECT * FROM products WHERE 1=1';
        const params = [];

        if (search) {
            query += ' AND (product_name LIKE ? OR size LIKE ?)';
            const s = `%${search}%`;
            params.push(s, s);
        }

        if (status) {
            query += ' AND status = ?';
            params.push(status);
        }

        query += ' ORDER BY product_name ASC';
        const [rows] = await pool.execute(query, params);
        return rows;
    },

    /** Get product by ID */
    async findById(id) {
        const [rows] = await pool.execute('SELECT * FROM products WHERE id = ?', [id]);
        return rows[0] || null;
    },

    /** Create a new product */
    async create(data) {
        const { product_name, size, bottles_per_carton, price_per_carton, stock_cartons, low_stock_threshold } = data;
        const [result] = await pool.execute(
            `INSERT INTO products (product_name, size, bottles_per_carton, price_per_carton, stock_cartons, low_stock_threshold) 
       VALUES (?, ?, ?, ?, ?, ?)`,
            [product_name, size, bottles_per_carton, price_per_carton, stock_cartons || 0, low_stock_threshold || 10]
        );
        return { id: result.insertId, ...data };
    },

    /** Update a product */
    async update(id, data) {
        const { product_name, size, bottles_per_carton, price_per_carton, stock_cartons, low_stock_threshold, status } = data;
        await pool.execute(
            `UPDATE products SET product_name=?, size=?, bottles_per_carton=?, price_per_carton=?, 
       stock_cartons=?, low_stock_threshold=?, status=? WHERE id=?`,
            [product_name, size, bottles_per_carton, price_per_carton, stock_cartons, low_stock_threshold, status || 'active', id]
        );
        return this.findById(id);
    },

    /** Delete a product */
    async delete(id) {
        const [result] = await pool.execute('DELETE FROM products WHERE id = ?', [id]);
        return result.affectedRows > 0;
    },

    /** Reduce stock when order is placed */
    async reduceStock(id, cartons) {
        await pool.execute(
            'UPDATE products SET stock_cartons = stock_cartons - ? WHERE id = ? AND stock_cartons >= ?',
            [cartons, id, cartons]
        );
    },

    /** Add stock */
    async addStock(id, cartons) {
        await pool.execute(
            'UPDATE products SET stock_cartons = stock_cartons + ? WHERE id = ?',
            [cartons, id]
        );
    },

    /** Get low stock products */
    async getLowStock() {
        const [rows] = await pool.execute(
            "SELECT * FROM products WHERE stock_cartons <= low_stock_threshold AND status = 'active'"
        );
        return rows;
    },
};

module.exports = Product;
