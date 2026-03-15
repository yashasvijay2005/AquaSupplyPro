// AquaSupply Pro - Product Controller
const Product = require('../models/Product');

const productController = {
    /** GET /api/products - List all products */
    async getAll(req, res, next) {
        try {
            const { search, status } = req.query;
            const products = await Product.findAll({ search, status });
            res.json(products);
        } catch (error) {
            next(error);
        }
    },

    /** GET /api/products/:id - Get product by ID */
    async getById(req, res, next) {
        try {
            const product = await Product.findById(req.params.id);
            if (!product) {
                return res.status(404).json({ error: 'Product not found' });
            }
            res.json(product);
        } catch (error) {
            next(error);
        }
    },

    /** POST /api/products - Create a new product */
    async create(req, res, next) {
        try {
            const product = await Product.create(req.body);
            res.status(201).json({ message: 'Product created successfully', data: product });
        } catch (error) {
            next(error);
        }
    },

    /** PUT /api/products/:id - Update a product */
    async update(req, res, next) {
        try {
            const exists = await Product.findById(req.params.id);
            if (!exists) {
                return res.status(404).json({ error: 'Product not found' });
            }
            const product = await Product.update(req.params.id, req.body);
            res.json({ message: 'Product updated successfully', data: product });
        } catch (error) {
            next(error);
        }
    },

    /** DELETE /api/products/:id - Delete a product */
    async delete(req, res, next) {
        try {
            const deleted = await Product.delete(req.params.id);
            if (!deleted) {
                return res.status(404).json({ error: 'Product not found' });
            }
            res.json({ message: 'Product deleted successfully' });
        } catch (error) {
            next(error);
        }
    },

    /** POST /api/products/:id/add-stock - Add stock to a product */
    async addStock(req, res, next) {
        try {
            const { cartons } = req.body;
            if (!cartons || cartons <= 0) {
                return res.status(400).json({ error: 'Invalid carton count' });
            }
            await Product.addStock(req.params.id, cartons);
            const product = await Product.findById(req.params.id);
            res.json({ message: 'Stock updated successfully', data: product });
        } catch (error) {
            next(error);
        }
    },

    /** GET /api/products/low-stock - Get low stock products */
    async getLowStock(req, res, next) {
        try {
            const products = await Product.getLowStock();
            res.json(products);
        } catch (error) {
            next(error);
        }
    },
};

module.exports = productController;
