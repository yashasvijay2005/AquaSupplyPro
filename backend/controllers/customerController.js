// AquaSupply Pro - Customer Controller
const Customer = require('../models/Customer');
const Order = require('../models/Order');
const Payment = require('../models/Payment');

const customerController = {
    /** GET /api/customers - List all customers with search/pagination */
    async getAll(req, res, next) {
        try {
            const { search, status, page = 1, limit = 20 } = req.query;
            const result = await Customer.findAll({ search, status, page: parseInt(page), limit: parseInt(limit) });
            res.json(result);
        } catch (error) {
            next(error);
        }
    },

    /** GET /api/customers/:id - Get customer details with orders, payments, balance */
    async getById(req, res, next) {
        try {
            const customer = await Customer.findById(req.params.id);
            if (!customer) {
                return res.status(404).json({ error: 'Customer not found' });
            }

            // Get related data
            const [orders, payments, outstanding] = await Promise.all([
                Order.findByCustomer(req.params.id),
                Payment.findByCustomer(req.params.id),
                Customer.getOutstanding(req.params.id),
            ]);

            res.json({ ...customer, orders, payments, ...outstanding });
        } catch (error) {
            next(error);
        }
    },

    /** POST /api/customers - Create a new customer */
    async create(req, res, next) {
        try {
            const customer = await Customer.create(req.body);
            res.status(201).json({ message: 'Customer created successfully', data: customer });
        } catch (error) {
            next(error);
        }
    },

    /** PUT /api/customers/:id - Update a customer */
    async update(req, res, next) {
        try {
            const exists = await Customer.findById(req.params.id);
            if (!exists) {
                return res.status(404).json({ error: 'Customer not found' });
            }
            const customer = await Customer.update(req.params.id, req.body);
            res.json({ message: 'Customer updated successfully', data: customer });
        } catch (error) {
            next(error);
        }
    },

    /** DELETE /api/customers/:id - Delete a customer */
    async delete(req, res, next) {
        try {
            const deleted = await Customer.delete(req.params.id);
            if (!deleted) {
                return res.status(404).json({ error: 'Customer not found' });
            }
            res.json({ message: 'Customer deleted successfully' });
        } catch (error) {
            next(error);
        }
    },
};

module.exports = customerController;
