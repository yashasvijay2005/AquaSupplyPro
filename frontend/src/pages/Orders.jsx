// AquaSupply Pro - Orders Page
import { useState, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Plus, Search, FileText, ChevronLeft, ChevronRight, ShoppingCart, Loader2, Download, Printer } from 'lucide-react';
import api from '@/services/api';

export default function Orders() {
    const [orders, setOrders] = useState([]);
    const [total, setTotal] = useState(0);
    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [search, setSearch] = useState('');
    const [loading, setLoading] = useState(true);
    const [dialogOpen, setDialogOpen] = useState(false);
    const [customers, setCustomers] = useState([]);
    const [products, setProducts] = useState([]);
    const [formData, setFormData] = useState({ customer_id: '', items: [], notes: '', order_date: new Date().toISOString().split('T')[0] });
    const [selectedProduct, setSelectedProduct] = useState('');
    const [selectedCartons, setSelectedCartons] = useState(1);
    const [selectedDiscount, setSelectedDiscount] = useState(0);
    const [saving, setSaving] = useState(false);
    const [invoiceOrder, setInvoiceOrder] = useState(null);

    useEffect(() => { fetchOrders(); }, [page, search]);

    const fetchOrders = async () => {
        setLoading(true);
        try {
            const res = await api.get('/orders', { params: { search, page, limit: 15 } });
            setOrders(res.data.data);
            setTotal(res.data.total);
            setTotalPages(res.data.totalPages);
        } catch (err) { console.error(err); }
        finally { setLoading(false); }
    };

    const openNewOrder = async () => {
        try {
            const [custRes, prodRes] = await Promise.all([
                api.get('/customers', { params: { limit: 100 } }),
                api.get('/products'),
            ]);
            setCustomers(custRes.data.data || []);
            setProducts(prodRes.data || []);
            setFormData({ customer_id: '', items: [], notes: '', order_date: new Date().toISOString().split('T')[0] });
            setSelectedProduct('');
            setSelectedCartons(1);
            setDialogOpen(true);
        } catch (err) { alert('Error loading data'); }
    };

    const handleProductChange = (productId) => {
        setSelectedProduct(productId);
    };

    const handleAddItem = () => {
        if (!selectedProduct || selectedCartons <= 0) return;
        
        const prod = products.find((p) => String(p.id) === String(selectedProduct));
        if (!prod) return;

        // Check stock
        const existingItem = formData.items.find(i => i.product_id === selectedProduct);
        const totalCartons = existingItem ? existingItem.cartons + selectedCartons : selectedCartons;
        
        if (prod.stock_cartons < totalCartons) {
            alert(`Insufficient stock. Only ${prod.stock_cartons} available.`);
            return;
        }

        const discountPct = Math.max(0, Math.min(selectedDiscount, 100));
        const discountAmt = prod.price_per_carton * (discountPct / 100);
        const effectivePrice = prod.price_per_carton - discountAmt;

        const newItems = [...formData.items];
        if (existingItem) {
            existingItem.cartons = totalCartons;
            existingItem.discount = discountAmt;
            existingItem.discount_pct = discountPct;
            existingItem.total = totalCartons * effectivePrice;
        } else {
            newItems.push({
                product_id: selectedProduct,
                product_name: prod.product_name,
                size: prod.size,
                cartons: selectedCartons,
                price_per_carton: prod.price_per_carton,
                discount: discountAmt,
                discount_pct: discountPct,
                total: selectedCartons * effectivePrice
            });
        }
        
        setFormData({ ...formData, items: newItems });
        setSelectedProduct('');
        setSelectedCartons(1);
        setSelectedDiscount(0);
    };

    const handleRemoveItem = (index) => {
        const newItems = [...formData.items];
        newItems.splice(index, 1);
        setFormData({ ...formData, items: newItems });
    };

    const calculateTotal = () => {
        return formData.items.reduce((sum, item) => sum + item.total, 0);
    };

    const calculateTotalDiscount = () => {
        return formData.items.reduce((sum, item) => sum + (parseFloat(item.discount || 0) * item.cartons), 0);
    };

    const handleCreateOrder = async () => {
        if (!formData.customer_id || formData.items.length === 0) return;
        setSaving(true);
        try {
            await api.post('/orders', formData);
            setDialogOpen(false);
            fetchOrders();
        } catch (err) { alert(err.response?.data?.error || 'Error creating order'); }
        finally { setSaving(false); }
    };

    const downloadInvoice = async (orderId) => {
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

    const viewInvoice = async (orderId) => {
        try {
            const res = await api.get(`/invoices/${orderId}`);
            setInvoiceOrder(res.data);
        } catch (err) { alert('Error loading invoice'); }
    };

    const printInvoice = () => {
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
        <td>${item.cartons}</td><td>₹${parseFloat(item.price_per_carton).toFixed(2)}</td>
        <td>₹${(item.cartons * parseFloat(item.price_per_carton)).toFixed(2)}</td>
        <td>${parseFloat(item.discount || 0) > 0 ? Math.round((parseFloat(item.discount) / parseFloat(item.price_per_carton)) * 100) + '%' : '—'}</td>
        <td>₹${parseFloat(item.total).toFixed(2)}</td></tr>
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
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Orders</h1>
                    <p className="text-sm text-gray-500 mt-1">{total} total orders</p>
                </div>
                <Button onClick={openNewOrder} className="bg-gradient-to-r from-sky-500 to-blue-600 shadow-lg shadow-sky-500/20">
                    <Plus className="w-4 h-4 mr-2" /> New Order
                </Button>
            </div>

            <div className="relative max-w-md">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <Input placeholder="Search by customer, invoice..." value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} className="pl-10" />
            </div>

            <Card>
                <CardContent className="p-0">
                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead><tr className="border-b bg-gray-50/80">
                                <th className="text-left py-3 px-4 text-xs font-semibold text-gray-500 uppercase">Invoice</th>
                                <th className="text-left py-3 px-4 text-xs font-semibold text-gray-500 uppercase">Customer</th>
                                <th className="text-left py-3 px-4 text-xs font-semibold text-gray-500 uppercase hidden md:table-cell">Product</th>
                                <th className="text-left py-3 px-4 text-xs font-semibold text-gray-500 uppercase hidden lg:table-cell">Cartons</th>
                                <th className="text-left py-3 px-4 text-xs font-semibold text-gray-500 uppercase">Total</th>
                                <th className="text-left py-3 px-4 text-xs font-semibold text-gray-500 uppercase hidden md:table-cell">Date</th>
                                <th className="text-left py-3 px-4 text-xs font-semibold text-gray-500 uppercase">Status</th>
                                <th className="text-right py-3 px-4 text-xs font-semibold text-gray-500 uppercase">Actions</th>
                            </tr></thead>
                            <tbody>
                                {loading ? (
                                    <tr><td colSpan={8} className="text-center py-12"><Loader2 className="w-6 h-6 animate-spin mx-auto text-gray-400" /></td></tr>
                                ) : orders.length === 0 ? (
                                    <tr><td colSpan={8} className="text-center py-12 text-gray-400"><ShoppingCart className="w-8 h-8 mx-auto mb-2" />No orders found</td></tr>
                                ) : orders.map((o) => (
                                    <tr key={o.id} className="border-b last:border-0 hover:bg-gray-50/50 transition-colors">
                                        <td className="py-3 px-4 text-sm font-mono text-sky-600">{o.invoice_number || `#${o.id}`}</td>
                                        <td className="py-3 px-4"><p className="text-sm font-medium">{o.customer_name}</p><p className="text-xs text-gray-500">{o.shop_name}</p></td>
                                        <td className="py-3 px-4 text-sm hidden md:table-cell">
                                            {o.items?.length === 1 ? `${o.items[0].product_name} (${o.items[0].size})` : `${o.items?.length || 0} Items`}
                                        </td>
                                        <td className="py-3 px-4 text-sm hidden lg:table-cell">
                                            {o.items?.reduce((sum, item) => sum + item.cartons, 0) || 0}
                                        </td>
                                        <td className="py-3 px-4 text-sm font-semibold">₹{parseFloat(o.total).toLocaleString('en-IN')}</td>
                                        <td className="py-3 px-4 text-sm text-gray-500 hidden md:table-cell">{new Date(o.order_date).toLocaleDateString('en-IN')}</td>
                                        <td className="py-3 px-4"><Badge variant={o.status === 'delivered' ? 'success' : o.status === 'cancelled' ? 'destructive' : 'warning'} className="capitalize">{o.status}</Badge></td>
                                        <td className="py-3 px-4">
                                            <div className="flex items-center justify-end gap-1">
                                                <Button variant="ghost" size="icon" onClick={() => viewInvoice(o.id)} title="View Invoice"><FileText className="w-4 h-4" /></Button>
                                                <Button variant="ghost" size="icon" onClick={() => downloadInvoice(o.id)} title="Download PDF"><Download className="w-4 h-4" /></Button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                    {totalPages > 1 && (
                        <div className="flex items-center justify-between px-4 py-3 border-t">
                            <p className="text-sm text-gray-500">Page {page} of {totalPages}</p>
                            <div className="flex gap-1">
                                <Button variant="outline" size="sm" onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1}><ChevronLeft className="w-4 h-4" /></Button>
                                <Button variant="outline" size="sm" onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page === totalPages}><ChevronRight className="w-4 h-4" /></Button>
                            </div>
                        </div>
                    )}
                </CardContent>
            </Card>

            {/* Create Order Dialog */}
            <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
                <DialogContent className="sm:max-w-3xl">
                    <DialogHeader><DialogTitle>Create Delivery Order</DialogTitle></DialogHeader>
                    <div className="space-y-4 py-4 px-1 max-h-[65vh] overflow-y-auto">
                        <div className="space-y-2">
                            <Label>Customer *</Label>
                            <Select value={formData.customer_id} onValueChange={(v) => setFormData({ ...formData, customer_id: v })}>
                                <SelectTrigger><SelectValue placeholder="Select customer" /></SelectTrigger>
                                <SelectContent>{customers.map((c) => <SelectItem key={c.id} value={String(c.id)}>{c.name}{c.shop_name ? ` — ${c.shop_name}` : ''}</SelectItem>)}</SelectContent>
                            </Select>
                        </div>
                        <div className="space-y-2 border rounded-lg p-3 bg-gray-50/50">
                            <Label>Add Product</Label>
                            <div className="flex gap-2 items-end">
                                <div className="flex-1">
                                    <Select value={selectedProduct} onValueChange={handleProductChange}>
                                        <SelectTrigger><SelectValue placeholder="Select product" /></SelectTrigger>
                                        <SelectContent>{products.map((p) => <SelectItem key={p.id} value={String(p.id)}>{p.product_name} ({p.size}) — ₹{p.price_per_carton} — Stock: {p.stock_cartons}</SelectItem>)}</SelectContent>
                                    </Select>
                                </div>
                                <div className="w-20">
                                    <Input type="number" min={1} value={selectedCartons} onChange={(e) => setSelectedCartons(parseInt(e.target.value) || 0)} placeholder="Quantity" />
                                </div>
                                <div className="w-24">
                                    <Input type="number" min={0} max={100} step={1} value={selectedDiscount} onChange={(e) => setSelectedDiscount(parseFloat(e.target.value) || 0)} placeholder="Discount %" />
                                </div>
                                <Button type="button" onClick={handleAddItem} disabled={!selectedProduct || selectedCartons <= 0} variant="secondary">Add</Button>
                            </div>
                            <p className="text-xs text-gray-400">Discount is percentage off per carton</p>
                        </div>

                        {formData.items.length > 0 && (
                            <div className="border rounded-lg overflow-hidden">
                                <table className="w-full text-sm">
                                    <thead className="bg-gray-100">
                                        <tr>
                                            <th className="text-left py-2 px-3">Product</th>
                                            <th className="text-right py-2 px-3">Qty</th>
                                            <th className="text-right py-2 px-3">Rate</th>
                                            <th className="text-right py-2 px-3">Amount</th>
                                            <th className="text-right py-2 px-3">Disc</th>
                                            <th className="text-right py-2 px-3">Total</th>
                                            <th className="text-center py-2 px-3 w-10"></th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {formData.items.map((item, idx) => (
                                            <tr key={idx} className="border-t">
                                                <td className="py-2 px-3">{item.product_name}</td>
                                                <td className="py-2 px-3 text-right">{item.cartons}</td>
                                                <td className="py-2 px-3 text-right">₹{item.price_per_carton}</td>
                                                <td className="py-2 px-3 text-right">₹{item.cartons * item.price_per_carton}</td>
                                                <td className="py-2 px-3 text-right text-orange-600">{item.discount_pct > 0 ? `${item.discount_pct}%` : '—'}</td>
                                                <td className="py-2 px-3 text-right">₹{item.total}</td>
                                                <td className="py-2 px-3 text-center">
                                                    <button type="button" onClick={() => handleRemoveItem(idx)} className="text-red-500 hover:text-red-700">&times;</button>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}

                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2 col-span-2 sm:col-span-1">
                                <Label>Order Date</Label>
                                <Input type="date" value={formData.order_date} onChange={(e) => setFormData({ ...formData, order_date: e.target.value })} />
                            </div>
                            <div className="space-y-2 col-span-2 sm:col-span-1">
                                <Label>Notes</Label>
                                <Input value={formData.notes} onChange={(e) => setFormData({ ...formData, notes: e.target.value })} placeholder="Optional notes" />
                            </div>
                        </div>

                        {formData.items.length > 0 && (
                            <div className="p-4 rounded-lg bg-sky-50 border border-sky-200">
                                <div className="flex justify-between text-sm"><span>Total Items</span><span>{formData.items.reduce((sum, item) => sum + item.cartons, 0)} cartons</span></div>
                                <div className="flex justify-between text-sm mt-1"><span>Subtotal</span><span>₹{formData.items.reduce((sum, item) => sum + (item.cartons * item.price_per_carton), 0).toLocaleString('en-IN')}</span></div>
                                {calculateTotalDiscount() > 0 && (
                                    <div className="flex justify-between text-sm text-orange-600 mt-1"><span>Discount</span><span>-₹{calculateTotalDiscount().toLocaleString('en-IN')}</span></div>
                                )}
                                <hr className="my-2 border-sky-200" />
                                <div className="flex justify-between font-bold text-lg"><span>Total</span><span className="text-sky-600">₹{calculateTotal().toLocaleString('en-IN')}</span></div>
                            </div>
                        )}
                    </div>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setDialogOpen(false)}>Cancel</Button>
                        <Button onClick={handleCreateOrder} disabled={saving || !formData.customer_id || formData.items.length === 0} className="bg-gradient-to-r from-sky-500 to-blue-600">
                            {saving ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : null}Create Order
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* Invoice Preview Dialog */}
            <Dialog open={!!invoiceOrder} onOpenChange={() => setInvoiceOrder(null)}>
                <DialogContent className="sm:max-w-3xl">
                    <DialogHeader><DialogTitle>Invoice {invoiceOrder?.invoice_number}</DialogTitle></DialogHeader>
                    {invoiceOrder && (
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
                    )}
                    <DialogFooter>
                        <Button variant="outline" onClick={() => downloadInvoice(invoiceOrder?.id)}><Download className="w-4 h-4 mr-2" />Download PDF</Button>
                        <Button onClick={printInvoice}><Printer className="w-4 h-4 mr-2" />Print</Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
}
