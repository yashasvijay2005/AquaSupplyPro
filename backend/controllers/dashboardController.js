// AquaSupply Pro - Dashboard Controller
const Customer = require('../models/Customer');
const Order = require('../models/Order');
const Payment = require('../models/Payment');
const Product = require('../models/Product');

const dashboardController = {
    /** GET /api/dashboard - Get dashboard statistics */
    async getStats(req, res, next) {
        try {
            const [todaySummary, customerCount, pendingPayments, lowStock, monthlyRevenue, topProducts, topCustomers] =
                await Promise.all([
                    Order.getTodaySummary(),
                    Customer.getCount(),
                    Payment.getPendingTotal(),
                    Product.getLowStock(),
                    Order.getMonthlyRevenue(),
                    Order.getTopProducts(),
                    Order.getTopCustomers(),
                ]);

            res.json({
                today: {
                    sales: parseFloat(todaySummary.total_sales),
                    orders: todaySummary.order_count,
                },
                totalCustomers: customerCount,
                pendingPayments: pendingPayments,
                lowStockProducts: lowStock,
                monthlyRevenue,
                topProducts,
                topCustomers,
            });
        } catch (error) {
            next(error);
        }
    },
};

module.exports = dashboardController;
