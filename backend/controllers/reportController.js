// AquaSupply Pro - Report Controller
const { pool } = require('../config/db');

const reportController = {
    /** GET /api/reports/daily - Daily sales report */
    async dailyReport(req, res, next) {
        try {
            const { date } = req.query;
            const reportDate = date || new Date().toISOString().split('T')[0];

            const [orders] = await pool.execute(
                `SELECT o.id, o.order_date, c.name as customer_name, c.shop_name, 
                 p.product_name, p.size, oi.cartons, oi.total
                 FROM order_items oi
                 JOIN orders o ON oi.order_id = o.id
                 JOIN customers c ON o.customer_id = c.id
                 JOIN products p ON oi.product_id = p.id
                 WHERE o.order_date = ? AND o.status != 'cancelled'
                 ORDER BY o.created_at ASC`,
                [reportDate]
            );

            const [summary] = await pool.execute(
                `SELECT COUNT(*) as total_orders, COALESCE(SUM(total), 0) as total_sales
                 FROM orders WHERE order_date = ? AND status != 'cancelled'`,
                [reportDate]
            );

            const [summaryCartons] = await pool.execute(
                `SELECT COALESCE(SUM(oi.cartons), 0) as total_cartons 
                 FROM order_items oi 
                 JOIN orders o ON oi.order_id = o.id 
                 WHERE o.order_date = ? AND o.status != 'cancelled'`,
                [reportDate]
            );

            const [payments] = await pool.execute(
                `SELECT COALESCE(SUM(amount), 0) as total_collected
         FROM payments WHERE payment_date = ?`,
                [reportDate]
            );

            res.json({
                date: reportDate,
                summary: { ...summary[0], total_cartons: summaryCartons[0].total_cartons, total_collected: parseFloat(payments[0].total_collected) },
                orders,
            });
        } catch (error) {
            next(error);
        }
    },

    /** GET /api/reports/monthly - Monthly sales report */
    async monthlyReport(req, res, next) {
        try {
            const { month, year } = req.query;
            const reportYear = year || new Date().getFullYear();
            const reportMonth = month || new Date().getMonth() + 1;

            const [orders] = await pool.execute(
                `SELECT o.order_date, c.name as customer_name, c.shop_name, p.product_name, p.size,
                 oi.cartons, oi.price_per_carton, oi.total, o.invoice_number
                 FROM order_items oi
                 JOIN orders o ON oi.order_id = o.id 
                 JOIN customers c ON o.customer_id = c.id 
                 JOIN products p ON oi.product_id = p.id 
                 WHERE YEAR(o.order_date) = ? AND MONTH(o.order_date) = ? AND o.status != 'cancelled'
                 ORDER BY o.order_date ASC`,
                [reportYear, reportMonth]
            );

            const [summary] = await pool.execute(
                `SELECT COUNT(*) as total_orders, COALESCE(SUM(total), 0) as total_sales
                 FROM orders WHERE YEAR(order_date) = ? AND MONTH(order_date) = ? AND status != 'cancelled'`,
                [reportYear, reportMonth]
            );

            const [summaryCartons] = await pool.execute(
                `SELECT COALESCE(SUM(oi.cartons), 0) as total_cartons 
                 FROM order_items oi 
                 JOIN orders o ON oi.order_id = o.id 
                 WHERE YEAR(o.order_date) = ? AND MONTH(o.order_date) = ? AND o.status != 'cancelled'`,
                [reportYear, reportMonth]
            );

            const [payments] = await pool.execute(
                `SELECT COALESCE(SUM(amount), 0) as total_collected
         FROM payments WHERE YEAR(payment_date) = ? AND MONTH(payment_date) = ?`,
                [reportYear, reportMonth]
            );

            res.json({
                year: parseInt(reportYear),
                month: parseInt(reportMonth),
                summary: { ...summary[0], total_cartons: summaryCartons[0].total_cartons, total_collected: parseFloat(payments[0].total_collected) },
                orders,
            });
        } catch (error) {
            next(error);
        }
    },

    /** GET /api/reports/outstanding - Customer outstanding report */
    async outstandingReport(req, res, next) {
        try {
            const [rows] = await pool.execute(
                `SELECT c.id, c.name, c.shop_name, c.phone,
         COALESCE(SUM(o.total), 0) as total_orders,
         COALESCE((SELECT SUM(p.amount) FROM payments p WHERE p.customer_id = c.id), 0) as total_paid
         FROM customers c
         LEFT JOIN orders o ON c.id = o.customer_id AND o.status != 'cancelled'
         WHERE c.status = 'active'
         GROUP BY c.id
         HAVING total_orders > total_paid
         ORDER BY (total_orders - total_paid) DESC`
            );

            const data = rows.map((r) => ({
                ...r,
                total_orders: parseFloat(r.total_orders),
                total_paid: parseFloat(r.total_paid),
                outstanding: parseFloat(r.total_orders) - parseFloat(r.total_paid),
            }));

            res.json(data);
        } catch (error) {
            next(error);
        }
    },

    /** GET /api/reports/product-sales - Product sales report */
    async productSalesReport(req, res, next) {
        try {
            const { date_from, date_to } = req.query;
        let query = `
        SELECT p.id, p.product_name, p.size, p.price_per_carton, p.stock_cartons,
        COALESCE(SUM(oi.cartons), 0) as total_cartons_sold,
        COALESCE(SUM(oi.total), 0) as total_revenue,
        COUNT(DISTINCT o.id) as order_count
        FROM products p
        LEFT JOIN order_items oi ON p.id = oi.product_id
        LEFT JOIN orders o ON oi.order_id = o.id AND o.status != 'cancelled'
      `;
            const params = [];

            if (date_from && date_to) {
                query += ' AND o.order_date BETWEEN ? AND ?';
                params.push(date_from, date_to);
            }

            query += ' GROUP BY p.id ORDER BY total_revenue DESC';

            const [rows] = await pool.execute(query, params);
            res.json(rows);
        } catch (error) {
            next(error);
        }
    },
};

module.exports = reportController;
