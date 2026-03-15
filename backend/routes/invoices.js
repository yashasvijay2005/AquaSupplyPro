// AquaSupply Pro - Invoice Routes
const express = require('express');
const router = express.Router();
const invoiceController = require('../controllers/invoiceController');
const authMiddleware = require('../middleware/auth');

router.use(authMiddleware);

router.get('/:orderId', invoiceController.getInvoiceData);
router.get('/:orderId/pdf', invoiceController.generatePDF);

module.exports = router;
