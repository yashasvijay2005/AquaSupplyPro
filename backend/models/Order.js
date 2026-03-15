// AquaSupply Pro - Order Model
const { pool } = require('../config/db');

const Order = {
    /** Get all orders with customer/product details */
    async findAll({ search = '', status = '', customer_id = '', date_from = '', date_to = '', page = 1, limit = 20 }) {
        let query = `
      SELECT o.*, c.name as customer_name, c.shop_name,
      (SELECT JSON_ARRAYAGG(JSON_OBJECT(
        'product_id', oi.product_id,
        'product_name', p.product_name,
        'size', p.size,
        'cartons', oi.cartons,
        'price_per_carton', oi.price_per_carton,
        'discount', oi.discount,
        'total', oi.total
      )) FROM order_items oi JOIN products p ON oi.product_id = p.id WHERE oi.order_id = o.id) as items
      FROM orders o 
      JOIN customers c ON o.customer_id = c.id 
      WHERE 1=1
    `;
        const params = [];

        if (search) {
            query += ' AND (c.name LIKE ? OR c.shop_name LIKE ? OR o.invoice_number LIKE ?)';
            const s = `%${search}%`;
            params.push(s, s, s);
        }

        if (status) {
            query += ' AND o.status = ?';
            params.push(status);
        }

        if (customer_id) {
            query += ' AND o.customer_id = ?';
            params.push(customer_id);
        }

        if (date_from) {
            query += ' AND o.order_date >= ?';
            params.push(date_from);
        }

        if (date_to) {
            query += ' AND o.order_date <= ?';
            params.push(date_to);
        }

        query += ' ORDER BY o.created_at DESC';

        // Get total count
        const countQuery = query.replace(/SELECT o\.\*, .*? FROM/, 'SELECT COUNT(*) as total FROM');
        const [countRows] = await pool.execute(countQuery, params);
        const total = countRows[0].total;

        // Paginate
        const offset = (page - 1) * limit;
        query += ' LIMIT ? OFFSET ?';
        params.push(String(limit), String(offset));

        const [rows] = await pool.execute(query, params);
        return { data: rows, total, page, limit, totalPages: Math.ceil(total / limit) };
    },

    /** Get order by ID */
    async findById(id) {
        const [rows] = await pool.execute(
            `SELECT o.*, c.name as customer_name, c.shop_name, c.phone as customer_phone, 
       c.address as customer_address,
       (SELECT JSON_ARRAYAGG(JSON_OBJECT(
         'product_id', oi.product_id,
         'product_name', p.product_name,
         'size', p.size,
         'bottles_per_carton', p.bottles_per_carton,
         'cartons', oi.cartons,
         'price_per_carton', oi.price_per_carton,
         'discount', oi.discount,
         'total', oi.total
       )) FROM order_items oi JOIN products p ON oi.product_id = p.id WHERE oi.order_id = o.id) as items
       FROM orders o 
       JOIN customers c ON o.customer_id = c.id 
       WHERE o.id = ?`,
            [id]
        );
        return rows[0] || null;
    },

    /** Generate next invoice number */
    async getNextInvoiceNumber() {
        const year = new Date().getFullYear();
        const [rows] = await pool.execute(
            "SELECT invoice_number FROM orders WHERE invoice_number LIKE ? ORDER BY id DESC LIMIT 1",
            [`INV-${year}-%`]
        );
        if (rows.length === 0) {
            return `INV-${year}-0001`;
        }
        const lastNum = parseInt(rows[0].invoice_number.split('-')[2]);
        return `INV-${year}-${String(lastNum + 1).padStart(4, '0')}`;
    },

    /** Create a new order */
    async create(data, items) {
        const { invoice_number, customer_id, total, status, notes, order_date } = data;
        const connection = await pool.getConnection();
        
        try {
            await connection.beginTransaction();

            const [result] = await connection.execute(
                `INSERT INTO orders (invoice_number, customer_id, total, status, notes, order_date) 
                 VALUES (?, ?, ?, ?, ?, ?)`,
                [invoice_number, customer_id, total, status || 'delivered', notes || null, order_date]
            );
            
            const orderId = result.insertId;

            for (const item of items) {
                await connection.execute(
                    `INSERT INTO order_items (order_id, product_id, cartons, price_per_carton, discount, total)
                     VALUES (?, ?, ?, ?, ?, ?)`,
                    [orderId, item.product_id, item.cartons, item.price_per_carton, item.discount || 0, item.total]
                );
            }

            await connection.commit();
            return { id: orderId, ...data, items };
        } catch (error) {
            await connection.rollback();
            throw error;
        } finally {
            connection.release();
        }
    },

    /** Get today's orders summary */
    async getTodaySummary() {
        const today = new Date().toISOString().split('T')[0];
        const [rows] = await pool.execute(
            `SELECT COUNT(*) as order_count, COALESCE(SUM(total), 0) as total_sales 
       FROM orders WHERE order_date = ? AND status != 'cancelled'`,
            [today]
        );
        return rows[0];
    },

    /** Get orders by customer */
    async findByCustomer(customerId) {
        const [rows] = await pool.execute(
            `SELECT o.*, 
       (SELECT JSON_ARRAYAGG(JSON_OBJECT(
         'product_name', p.product_name,
         'size', p.size,
         'bottles_per_carton', p.bottles_per_carton,
         'cartons', oi.cartons,
         'price_per_carton', oi.price_per_carton,
         'discount', oi.discount,
         'total', oi.total
       )) FROM order_items oi JOIN products p ON oi.product_id = p.id WHERE oi.order_id = o.id) as items
       FROM orders o 
       WHERE o.customer_id = ? ORDER BY o.order_date DESC`,
            [customerId]
        );
        return rows;
    },

    /** Get monthly revenue data for charts */
    async getMonthlyRevenue(year) {
        const [rows] = await pool.execute(
            `SELECT MONTH(order_date) as month, SUM(total) as revenue, COUNT(*) as orders
       FROM orders WHERE YEAR(order_date) = ? AND status != 'cancelled'
       GROUP BY MONTH(order_date) ORDER BY month`,
            [year || new Date().getFullYear()]
        );
        return rows;
    },

    /** Get top selling products */
    async getTopProducts(limit = 5) {
        const [rows] = await pool.execute(
            `SELECT p.product_name, p.size, SUM(oi.cartons) as total_cartons, SUM(oi.total) as total_revenue
       FROM order_items oi 
       JOIN products p ON oi.product_id = p.id 
       JOIN orders o ON oi.order_id = o.id
       WHERE o.status != 'cancelled'
       GROUP BY oi.product_id ORDER BY total_revenue DESC LIMIT ?`,
            [String(limit)]
        );
        return rows;
    },

    /** Get top customers */
    async getTopCustomers(limit = 5) {
        const [rows] = await pool.execute(
            `SELECT c.name, c.shop_name, SUM(o.total) as total_orders, COUNT(o.id) as order_count
       FROM orders o JOIN customers c ON o.customer_id = c.id 
       WHERE o.status != 'cancelled'
       GROUP BY o.customer_id ORDER BY total_orders DESC LIMIT ?`,
            [String(limit)]
        );
        return rows;
    },
};

module.exports = Order;
