// AquaSupply Pro - Payment Controller
const Payment = require('../models/Payment');

const paymentController = {
    /** GET /api/payments - List all payments */
    async getAll(req, res, next) {
        try {
            const { search, customer_id, payment_method, date_from, date_to, page = 1, limit = 20 } = req.query;
            const result = await Payment.findAll({
                search, customer_id, payment_method, date_from, date_to,
                page: parseInt(page), limit: parseInt(limit),
            });
            res.json(result);
        } catch (error) {
            next(error);
        }
    },

    /** POST /api/payments - Record a new payment */
    async create(req, res, next) {
        try {
            const { customer_id, order_id, amount, payment_method, reference_number, notes, payment_date } = req.body;

            if (!customer_id || !amount || amount <= 0) {
                return res.status(400).json({ error: 'Customer ID and valid amount are required' });
            }

            const payment = await Payment.create({
                customer_id,
                order_id,
                amount,
                payment_method: payment_method || 'cash',
                reference_number,
                notes,
                payment_date: payment_date || new Date().toISOString().split('T')[0],
            });

            res.status(201).json({ message: 'Payment recorded successfully', data: payment });
        } catch (error) {
            next(error);
        }
    },
};

module.exports = paymentController;
