// AquaSupply Pro - Invoice PDF Service
const PDFDocument = require('pdfkit');

const invoiceService = {
    /**
     * Generate a PDF invoice from order data.
     * @param {Object} order - Order with customer and product details
     * @returns {Promise<Buffer>} PDF buffer
     */
    async generateInvoicePDF(order) {
        return new Promise((resolve, reject) => {
            try {
                const doc = new PDFDocument({ size: 'A4', margin: 50 });
                const buffers = [];

                doc.on('data', (chunk) => buffers.push(chunk));
                doc.on('end', () => resolve(Buffer.concat(buffers)));
                doc.on('error', reject);

                // Header
                doc.fontSize(24).font('Helvetica-Bold').text('AquaSupply Pro', { align: 'center' });
                doc.fontSize(10).font('Helvetica').text('Packaged Drinking Water Distribution', { align: 'center' });
                doc.moveDown(0.5);

                // Invoice title
                doc.fontSize(18).font('Helvetica-Bold').text('INVOICE', { align: 'center' });
                doc.moveDown(0.5);

                // Divider
                doc.moveTo(50, doc.y).lineTo(545, doc.y).stroke('#3B82F6');
                doc.moveDown();

                // Invoice details (left side)
                const startY = doc.y;
                doc.fontSize(10).font('Helvetica-Bold').text('Invoice Number:', 50);
                doc.font('Helvetica').text(order.invoice_number || `INV-${order.id}`, 160, doc.y - 12);
                doc.font('Helvetica-Bold').text('Date:', 50);
                doc.font('Helvetica').text(new Date(order.order_date).toLocaleDateString('en-IN'), 160, doc.y - 12);
                doc.font('Helvetica-Bold').text('Status:', 50);
                doc.font('Helvetica').text(order.status?.toUpperCase() || 'DELIVERED', 160, doc.y - 12);

                // Customer details (right side)
                doc.y = startY;
                doc.fontSize(10).font('Helvetica-Bold').text('Bill To:', 350);
                doc.font('Helvetica').text(order.customer_name || 'N/A', 350);
                if (order.shop_name) doc.text(order.shop_name, 350);
                if (order.customer_phone) doc.text(`Phone: ${order.customer_phone}`, 350);
                if (order.customer_address) doc.text(order.customer_address, 350, doc.y, { width: 195 });
                doc.moveDown(2);

                // Table header
                const tableTop = doc.y;
                const col1 = 50, col2 = 200, col3 = 300, col4 = 380, col5 = 460;

                doc.rect(col1, tableTop, 495, 25).fill('#3B82F6');
                doc.fontSize(10).font('Helvetica-Bold').fillColor('#FFFFFF');
                doc.text('Product', col1 + 10, tableTop + 7);
                doc.text('Size', col2 + 10, tableTop + 7);
                doc.text('Cartons', col3 + 10, tableTop + 7);
                doc.text('Rate/Carton', col4 + 10, tableTop + 7);
                doc.text('Amount', col5 + 10, tableTop + 7);

                // Table row
                const rowTop = tableTop + 30;
                doc.fillColor('#000000').font('Helvetica');
                doc.text(order.product_name || 'N/A', col1 + 10, rowTop);
                doc.text(order.size || 'N/A', col2 + 10, rowTop);
                doc.text(String(order.cartons), col3 + 10, rowTop);
                doc.text(`₹${parseFloat(order.price_per_carton).toFixed(2)}`, col4 + 10, rowTop);
                doc.text(`₹${parseFloat(order.total).toFixed(2)}`, col5 + 10, rowTop);

                // Divider below table
                doc.moveTo(50, rowTop + 25).lineTo(545, rowTop + 25).stroke('#E5E7EB');

                // Total
                const totalY = rowTop + 40;
                doc.rect(col4, totalY, 95, 25).fill('#F3F4F6');
                doc.fillColor('#000000').fontSize(11).font('Helvetica-Bold');
                doc.text('Total:', col4 + 10, totalY + 7);
                doc.text(`₹${parseFloat(order.total).toFixed(2)}`, col5 + 10, totalY + 7);

                // Bottles info
                doc.moveDown(4);
                if (order.bottles_per_carton) {
                    doc.fontSize(9).font('Helvetica').fillColor('#6B7280');
                    doc.text(`Total Bottles: ${order.cartons * order.bottles_per_carton} (${order.bottles_per_carton} per carton)`, 50);
                }

                // Footer
                doc.y = 700;
                doc.moveTo(50, doc.y).lineTo(545, doc.y).stroke('#E5E7EB');
                doc.moveDown();
                doc.fontSize(9).font('Helvetica').fillColor('#6B7280');
                doc.text('Thank you for your business!', { align: 'center' });
                doc.text('AquaSupply Pro - Packaged Drinking Water Distribution', { align: 'center' });

                doc.end();
            } catch (error) {
                reject(error);
            }
        });
    },
};

module.exports = invoiceService;
