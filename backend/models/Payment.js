// AquaSupply Pro - Payment Model
const { pool } = require('../config/db');

const Payment = {
    /** Get all payments with customer details */
    async findAll({ search = '', customer_id = '', payment_method = '', date_from = '', date_to = '', page = 1, limit = 20 }) {
        let query = `
      SELECT p.*, c.name as customer_name, c.shop_name 
      FROM payments p 
      JOIN customers c ON p.customer_id = c.id 
      WHERE 1=1
    `;
        const params = [];

        if (search) {
            query += ' AND (c.name LIKE ? OR c.shop_name LIKE ? OR p.reference_number LIKE ?)';
            const s = `%${search}%`;
            params.push(s, s, s);
        }

        if (customer_id) {
            query += ' AND p.customer_id = ?';
            params.push(customer_id);
        }

        if (payment_method) {
            query += ' AND p.payment_method = ?';
            params.push(payment_method);
        }

        if (date_from) {
            query += ' AND p.payment_date >= ?';
            params.push(date_from);
        }

        if (date_to) {
            query += ' AND p.payment_date <= ?';
            params.push(date_to);
        }

        query += ' ORDER BY p.created_at DESC';

        // Total count
        const countQuery = query.replace(/SELECT p\.\*, .*? FROM/, 'SELECT COUNT(*) as total FROM');
        const [countRows] = await pool.execute(countQuery, params);
        const total = countRows[0].total;

        // Paginate
        const offset = (page - 1) * limit;
        query += ' LIMIT ? OFFSET ?';
        params.push(String(limit), String(offset));

        const [rows] = await pool.execute(query, params);
        return { data: rows, total, page, limit, totalPages: Math.ceil(total / limit) };
    },

    /** Create a new payment */
    async create(data) {
        const { customer_id, order_id, amount, payment_method, reference_number, notes, payment_date } = data;
        const [result] = await pool.execute(
            `INSERT INTO payments (customer_id, order_id, amount, payment_method, reference_number, notes, payment_date) 
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
            [customer_id, order_id || null, amount, payment_method || 'cash', reference_number || null, notes || null, payment_date]
        );
        return { id: result.insertId, ...data };
    },

    /** Get payments by customer */
    async findByCustomer(customerId) {
        const [rows] = await pool.execute(
            `SELECT p.*, o.invoice_number 
       FROM payments p 
       LEFT JOIN orders o ON p.order_id = o.id 
       WHERE p.customer_id = ? ORDER BY p.payment_date DESC`,
            [customerId]
        );
        return rows;
    },

    /** Get pending payment amount (total orders - total payments) */
    async getPendingTotal() {
        const [rows] = await pool.execute(
            `SELECT 
        COALESCE((SELECT SUM(total) FROM orders WHERE status != 'cancelled'), 0) as total_orders,
        COALESCE((SELECT SUM(amount) FROM payments), 0) as total_payments`
        );
        const { total_orders, total_payments } = rows[0];
        return parseFloat(total_orders) - parseFloat(total_payments);
    },

    /** Get daily collection */
    async getDailyCollection(date) {
        const [rows] = await pool.execute(
            'SELECT COALESCE(SUM(amount), 0) as total FROM payments WHERE payment_date = ?',
            [date]
        );
        return parseFloat(rows[0].total);
    },
};

module.exports = Payment;
