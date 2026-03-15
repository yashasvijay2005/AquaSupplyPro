// AquaSupply Pro - Customer Model
const { pool } = require('../config/db');

const Customer = {
    /** Get all customers with optional search */
    async findAll({ search = '', status = '', page = 1, limit = 20 }) {
        let query = 'SELECT * FROM customers WHERE 1=1';
        const params = [];

        if (search) {
            query += ' AND (name LIKE ? OR shop_name LIKE ? OR phone LIKE ?)';
            const s = `%${search}%`;
            params.push(s, s, s);
        }

        if (status) {
            query += ' AND status = ?';
            params.push(status);
        }

        query += ' ORDER BY created_at DESC';

        // Get total count
        const countQuery = query.replace('SELECT *', 'SELECT COUNT(*) as total');
        const [countRows] = await pool.execute(countQuery, params);
        const total = countRows[0].total;

        // Paginate
        const offset = (page - 1) * limit;
        query += ' LIMIT ? OFFSET ?';
        params.push(String(limit), String(offset));

        const [rows] = await pool.execute(query, params);
        return { data: rows, total, page, limit, totalPages: Math.ceil(total / limit) };
    },

    /** Get customer by ID */
    async findById(id) {
        const [rows] = await pool.execute('SELECT * FROM customers WHERE id = ?', [id]);
        return rows[0] || null;
    },

    /** Create a new customer */
    async create(data) {
        const { name, shop_name, phone, email, address, customer_type, credit_limit } = data;
        const [result] = await pool.execute(
            `INSERT INTO customers (name, shop_name, phone, email, address, customer_type, credit_limit) 
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
            [name, shop_name || null, phone || null, email || null, address || null, customer_type || 'shop', credit_limit || 0]
        );
        return { id: result.insertId, ...data };
    },

    /** Update a customer */
    async update(id, data) {
        const { name, shop_name, phone, email, address, customer_type, credit_limit, status } = data;
        await pool.execute(
            `UPDATE customers SET name=?, shop_name=?, phone=?, email=?, address=?, 
       customer_type=?, credit_limit=?, status=? WHERE id=?`,
            [name, shop_name, phone, email, address, customer_type, credit_limit, status || 'active', id]
        );
        return this.findById(id);
    },

    /** Delete a customer */
    async delete(id) {
        const [result] = await pool.execute('DELETE FROM customers WHERE id = ?', [id]);
        return result.affectedRows > 0;
    },

    /** Get customer outstanding balance */
    async getOutstanding(customerId) {
        const [rows] = await pool.execute(
            `SELECT 
        COALESCE(SUM(o.total), 0) as total_orders,
        COALESCE((SELECT SUM(p.amount) FROM payments p WHERE p.customer_id = ?), 0) as total_payments
       FROM orders o WHERE o.customer_id = ? AND o.status != 'cancelled'`,
            [customerId, customerId]
        );
        const { total_orders, total_payments } = rows[0];
        return {
            total_orders: parseFloat(total_orders),
            total_payments: parseFloat(total_payments),
            outstanding: parseFloat(total_orders) - parseFloat(total_payments),
        };
    },

    /** Get total count of active customers */
    async getCount() {
        const [rows] = await pool.execute(
            "SELECT COUNT(*) as count FROM customers WHERE status = 'active'"
        );
        return rows[0].count;
    },
};

module.exports = Customer;
