// AquaSupply Pro - Order Controller
const Order = require('../models/Order');
const Product = require('../models/Product');
const Customer = require('../models/Customer');

const orderController = {
    /** GET /api/orders - List all orders */
    async getAll(req, res, next) {
        try {
            const { search, status, customer_id, date_from, date_to, page = 1, limit = 20 } = req.query;
            const result = await Order.findAll({
                search, status, customer_id, date_from, date_to,
                page: parseInt(page), limit: parseInt(limit),
            });
            res.json(result);
        } catch (error) {
            next(error);
        }
    },

    /** GET /api/orders/:id - Get order by ID */
    async getById(req, res, next) {
        try {
            const order = await Order.findById(req.params.id);
            if (!order) {
                return res.status(404).json({ error: 'Order not found' });
            }
            res.json(order);
        } catch (error) {
            next(error);
        }
    },

    /** POST /api/orders - Create a new order (delivery) */
    async create(req, res, next) {
        try {
            const { customer_id, items, notes, order_date } = req.body;

            if (!items || !Array.isArray(items) || items.length === 0) {
                return res.status(400).json({ error: 'At least one item is required' });
            }

            // Validate customer exists
            const customer = await Customer.findById(customer_id);
            if (!customer) {
                return res.status(400).json({ error: 'Customer not found' });
            }

            // Validate products and stock, calculate total
            let grandTotal = 0;
            const processedItems = [];

            for (const item of items) {
                const product = await Product.findById(item.product_id);
                if (!product) {
                    return res.status(400).json({ error: `Product ID ${item.product_id} not found` });
                }

                if (product.stock_cartons < item.cartons) {
                    return res.status(400).json({
                        error: `Insufficient stock for ${product.product_name}. Available: ${product.stock_cartons} cartons`,
                    });
                }

                const price_per_carton = product.price_per_carton;
                const discount = parseFloat(item.discount) || 0;
                const effectivePrice = Math.max(0, price_per_carton - discount);
                const itemTotal = item.cartons * effectivePrice;
                grandTotal += itemTotal;

                processedItems.push({
                    product_id: item.product_id,
                    cartons: item.cartons,
                    price_per_carton,
                    discount,
                    total: itemTotal
                });
            }

            // Generate invoice number
            const invoice_number = await Order.getNextInvoiceNumber();

            // Create order with items
            const orderData = {
                invoice_number,
                customer_id,
                total: grandTotal,
                status: 'delivered',
                notes,
                order_date: order_date || new Date().toISOString().split('T')[0],
            };

            const order = await Order.create(orderData, processedItems);

            // Reduce stock for all items
            for (const item of processedItems) {
                await Product.reduceStock(item.product_id, item.cartons);
            }

            res.status(201).json({
                message: 'Order created successfully',
                data: order,
            });
        } catch (error) {
            next(error);
        }
    },
};

module.exports = orderController;
