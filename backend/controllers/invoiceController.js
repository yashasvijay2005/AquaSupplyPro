// AquaSupply Pro - Invoice Controller
const Order = require('../models/Order');
const invoiceService = require('../services/invoiceService');

const invoiceController = {
    /** GET /api/invoices/:orderId - Generate PDF invoice for an order */
    async generatePDF(req, res, next) {
        try {
            const order = await Order.findById(req.params.orderId);
            if (!order) {
                return res.status(404).json({ error: 'Order not found' });
            }

            const pdfBuffer = await invoiceService.generateInvoicePDF(order);

            res.set({
                'Content-Type': 'application/pdf',
                'Content-Disposition': `attachment; filename=invoice-${order.invoice_number}.pdf`,
                'Content-Length': pdfBuffer.length,
            });
            res.send(pdfBuffer);
        } catch (error) {
            next(error);
        }
    },

    /** GET /api/invoices/:orderId/data - Get invoice data as JSON */
    async getInvoiceData(req, res, next) {
        try {
            const order = await Order.findById(req.params.orderId);
            if (!order) {
                return res.status(404).json({ error: 'Order not found' });
            }
            res.json(order);
        } catch (error) {
            next(error);
        }
    },
};

module.exports = invoiceController;
