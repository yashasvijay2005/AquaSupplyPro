import { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Download, Printer, Loader2 } from 'lucide-react';
import api from '@/services/api';

export default function InvoiceModal({ orderId, open, onOpenChange }) {
    const [invoiceOrder, setInvoiceOrder] = useState(null);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (open && orderId) {
            fetchInvoice();
        } else {
            setInvoiceOrder(null);
        }
    }, [open, orderId]);

    const fetchInvoice = async () => {
        setLoading(true);
        try {
            const res = await api.get(`/invoices/${orderId}`);
            setInvoiceOrder(res.data);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const downloadInvoice = async () => {
        if (!orderId) return;
        try {
            const res = await api.get(`/invoices/${orderId}/pdf`, { responseType: 'blob' });
            const url = window.URL.createObjectURL(new Blob([res.data]));
            const a = document.createElement('a');
            a.href = url;
            a.download = `invoice-${orderId}.pdf`;
            a.click();
            window.URL.revokeObjectURL(url);
        } catch (err) { alert('Error downloading invoice'); }
    };

    const printInvoice = () => {
        if (!invoiceOrder) return;
        const printWindow = window.open('', '_blank');
        printWindow.document.write(`
      <html><head><title>Invoice ${invoiceOrder?.invoice_number}</title>
      <style>body{font-family:Inter,sans-serif;padding:40px;max-width:800px;margin:auto}
      h1{color:#0EA5E9;text-align:center;margin-bottom:5px}
      .subtitle{text-align:center;color:#6b7280;margin-bottom:30px}
      table{width:100%;border-collapse:collapse;margin:20px 0}
      th{background:#0EA5E9;color:white;padding:10px;text-align:left}
      td{padding:10px;border-bottom:1px solid #e5e7eb}
      .total{text-align:right;font-size:18px;font-weight:bold;margin-top:20px}
      .info-grid{display:grid;grid-template-columns:1fr 1fr;gap:20px;margin-bottom:20px}
      .footer{text-align:center;color:#9ca3af;margin-top:40px;padding-top:20px;border-top:1px solid #e5e7eb}
      </style></head><body>
      <h1>AquaSupply Pro</h1>
      <p class="subtitle">Packaged Drinking Water Distribution</p>
      <hr/>
      <div class="info-grid">
        <div><strong>Invoice:</strong> ${invoiceOrder?.invoice_number || '#' + invoiceOrder?.id}<br/>
        <strong>Date:</strong> ${new Date(invoiceOrder?.order_date).toLocaleDateString('en-IN')}<br/>
        <strong>Status:</strong> ${invoiceOrder?.status?.toUpperCase()}</div>
        <div><strong>Bill To:</strong><br/>${invoiceOrder?.customer_name}<br/>
        ${invoiceOrder?.shop_name || ''}<br/>${invoiceOrder?.customer_phone || ''}<br/>
        ${invoiceOrder?.customer_address || ''}</div>
      </div>
      <table><tr><th>Product</th><th>Size</th><th>Cartons</th><th>Rate</th><th>Amount</th><th>Disc</th><th>Total</th></tr>
      ${invoiceOrder?.items?.map(item => `
        <tr><td>${item.product_name}</td><td>${item.size}</td>
        <td>${item.cartons}</td><td>\u20b9${parseFloat(item.price_per_carton).toFixed(2)}</td>
        <td>\u20b9${(item.cartons * parseFloat(item.price_per_carton)).toFixed(2)}</td>
        <td>${parseFloat(item.discount || 0) > 0 ? Math.round((parseFloat(item.discount) / parseFloat(item.price_per_carton)) * 100) + '%' : '\u2014'}</td>
        <td>\u20b9${parseFloat(item.total).toFixed(2)}</td></tr>
      `).join('')}
      </table>
      <p class="total">Total: ₹${parseFloat(invoiceOrder?.total).toLocaleString('en-IN')}</p>
      <p class="footer">Thank you for your business!<br/>AquaSupply Pro</p>
      </body></html>
    `);
        printWindow.document.close();
        printWindow.print();
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-3xl">
                <DialogHeader><DialogTitle>Invoice {invoiceOrder?.invoice_number || (orderId ? '#' + orderId : '')}</DialogTitle></DialogHeader>
                {loading ? (
                    <div className="py-12 flex justify-center"><Loader2 className="w-8 h-8 animate-spin text-gray-400"/></div>
                ) : invoiceOrder ? (
                    <div className="space-y-4 py-4">
                        <div className="grid grid-cols-2 gap-4 text-sm">
                            <div><p className="text-gray-500">Customer</p><p className="font-medium">{invoiceOrder.customer_name}</p>{invoiceOrder.shop_name && <p className="text-xs text-gray-500">{invoiceOrder.shop_name}</p>}</div>
                            <div><p className="text-gray-500">Date</p><p className="font-medium">{new Date(invoiceOrder.order_date).toLocaleDateString('en-IN')}</p></div>
                        </div>
                        <div className="rounded-lg border overflow-hidden">
                            <table className="w-full text-sm">
                                <thead><tr className="bg-gray-50"><th className="text-left py-2 px-3 text-xs text-gray-500">Product</th><th className="text-left py-2 px-3 text-xs text-gray-500">Cartons</th><th className="text-left py-2 px-3 text-xs text-gray-500">Rate</th><th className="text-right py-2 px-3 text-xs text-gray-500">Amount</th><th className="text-left py-2 px-3 text-xs text-gray-500">Disc</th><th className="text-right py-2 px-3 text-xs text-gray-500">Total</th></tr></thead>
                                <tbody>
                                    {invoiceOrder.items?.map((item, idx) => (
                                        <tr key={idx}>
                                            <td className="py-2 px-3">{item.product_name} ({item.size})</td>
                                            <td className="py-2 px-3">{item.cartons}</td>
                                            <td className="py-2 px-3">{"\u20b9"}{parseFloat(item.price_per_carton).toFixed(2)}</td>
                                            <td className="py-2 px-3 text-right">{"\u20b9"}{(item.cartons * parseFloat(item.price_per_carton)).toFixed(2)}</td>
                                            <td className="py-2 px-3 text-orange-600">{parseFloat(item.discount || 0) > 0 ? Math.round((parseFloat(item.discount) / parseFloat(item.price_per_carton)) * 100) + '%' : '—'}</td>
                                            <td className="py-2 px-3 text-right font-semibold">{"\u20b9"}{parseFloat(item.total).toLocaleString('en-IN')}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                        <div className="flex justify-between items-center p-3 rounded-lg bg-sky-50">
                            <span className="font-bold text-lg">Total</span>
                            <span className="font-bold text-xl text-sky-600">₹{parseFloat(invoiceOrder.total).toLocaleString('en-IN')}</span>
                        </div>
                    </div>
                ) : null}
                <DialogFooter>
                    <Button variant="outline" onClick={downloadInvoice} disabled={!invoiceOrder}><Download className="w-4 h-4 mr-2" />Download PDF</Button>
                    <Button onClick={printInvoice} disabled={!invoiceOrder}><Printer className="w-4 h-4 mr-2" />Print</Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
