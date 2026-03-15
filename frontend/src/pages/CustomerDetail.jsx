// AquaSupply Pro - Customer Detail Page
import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ArrowLeft, Phone, MapPin, Mail, Building2, DollarSign, ShoppingCart, CreditCard, MessageCircle } from 'lucide-react';
import api from '@/services/api';
import InvoiceModal from '@/components/InvoiceModal';

export default function CustomerDetail() {
    const { id } = useParams();
    const navigate = useNavigate();
    const [customer, setCustomer] = useState(null);
    const [loading, setLoading] = useState(true);
    const [selectedOrderId, setSelectedOrderId] = useState(null);

    useEffect(() => { fetchCustomer(); }, [id]);

    const fetchCustomer = async () => {
        try {
            const res = await api.get(`/customers/${id}`);
            setCustomer(res.data);
        } catch (err) { console.error(err); navigate('/customers'); }
        finally { setLoading(false); }
    };

    const sendWhatsApp = () => {
        if (!customer?.phone) return;
        const phone = customer.phone.replace(/[^0-9]/g, '');
        const message = `Hi ${customer.name},\n\nYour outstanding balance with AquaSupply Pro is: ₹${(customer.outstanding || 0).toLocaleString('en-IN')}\n\nPlease make the payment at your earliest convenience.\n\nThank you!`;
        window.open(`https://wa.me/91${phone}?text=${encodeURIComponent(message)}`, '_blank');
    };

    if (loading) {
        return <div className="flex items-center justify-center h-64"><div className="w-10 h-10 border-4 border-sky-200 border-t-sky-500 rounded-full animate-spin" /></div>;
    }

    if (!customer) return null;

    return (
        <div className="space-y-6">
            <div className="flex items-center gap-4">
                <Button variant="ghost" size="icon" onClick={() => navigate('/customers')}>
                    <ArrowLeft className="w-5 h-5" />
                </Button>
                <div className="flex-1">
                    <h1 className="text-2xl font-bold text-gray-900">{customer.name}</h1>
                    {customer.shop_name && <p className="text-sm text-gray-500">{customer.shop_name}</p>}
                </div>
                <Button variant="outline" onClick={sendWhatsApp} className="text-green-600 border-green-200 hover:bg-green-50">
                    <MessageCircle className="w-4 h-4 mr-2" /> WhatsApp
                </Button>
            </div>

            {/* Info Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <Card className="border-0 shadow-md">
                    <CardContent className="p-5">
                        <p className="text-sm text-gray-500">Total Orders</p>
                        <p className="text-2xl font-bold text-gray-900 mt-1">₹{(customer.total_orders || 0).toLocaleString('en-IN')}</p>
                    </CardContent>
                </Card>
                <Card className="border-0 shadow-md">
                    <CardContent className="p-5">
                        <p className="text-sm text-gray-500">Total Payments</p>
                        <p className="text-2xl font-bold text-emerald-600 mt-1">₹{(customer.total_payments || 0).toLocaleString('en-IN')}</p>
                    </CardContent>
                </Card>
                <Card className="border-0 shadow-md">
                    <CardContent className="p-5">
                        <p className="text-sm text-gray-500">Outstanding Balance</p>
                        <p className={`text-2xl font-bold mt-1 ${customer.outstanding > 0 ? 'text-red-600' : 'text-emerald-600'}`}>
                            ₹{(customer.outstanding || 0).toLocaleString('en-IN')}
                        </p>
                    </CardContent>
                </Card>
            </div>

            {/* Contact Info */}
            <Card>
                <CardHeader><CardTitle className="text-base">Contact Information</CardTitle></CardHeader>
                <CardContent>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                        {customer.phone && <div className="flex items-center gap-2 text-gray-600"><Phone className="w-4 h-4 text-gray-400" />{customer.phone}</div>}
                        {customer.email && <div className="flex items-center gap-2 text-gray-600"><Mail className="w-4 h-4 text-gray-400" />{customer.email}</div>}
                        {customer.address && <div className="flex items-start gap-2 text-gray-600"><MapPin className="w-4 h-4 text-gray-400 mt-0.5" />{customer.address}</div>}
                        <div className="flex items-center gap-2 text-gray-600"><Building2 className="w-4 h-4 text-gray-400" /><Badge variant="secondary" className="capitalize">{customer.customer_type?.replace('_', ' ')}</Badge></div>
                    </div>
                </CardContent>
            </Card>

            {/* Orders Table */}
            <Card>
                <CardHeader><CardTitle className="text-base flex items-center gap-2"><ShoppingCart className="w-5 h-5" /> Order History ({customer.orders?.length || 0})</CardTitle></CardHeader>
                <CardContent className="p-0">
                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead><tr className="border-b bg-gray-50/80">
                                <th className="text-left py-2 px-4 text-xs font-semibold text-gray-500">Invoice</th>
                                <th className="text-left py-2 px-4 text-xs font-semibold text-gray-500">Items</th>
                                <th className="text-left py-2 px-4 text-xs font-semibold text-gray-500">Cartons</th>
                                <th className="text-left py-2 px-4 text-xs font-semibold text-gray-500">Total</th>
                                <th className="text-left py-2 px-4 text-xs font-semibold text-gray-500">Date</th>
                            </tr></thead>
                            <tbody>
                                {(customer.orders || []).map((o) => (
                                    <tr key={o.id} className="border-b last:border-0 hover:bg-gray-50/50">
                                        <td 
                                            className="py-2 px-4 text-sm font-mono text-sky-600 cursor-pointer hover:underline"
                                            onClick={() => setSelectedOrderId(o.id)}
                                        >
                                            {o.invoice_number || `#${o.id}`}
                                        </td>
                                        <td className="py-2 px-4 text-sm">{o.items?.length === 1 ? `${o.items[0].product_name} (${o.items[0].size})` : `${o.items?.length || 0} Items`}</td>
                                        <td className="py-2 px-4 text-sm">{o.items?.reduce((sum, item) => sum + item.cartons, 0) || 0}</td>
                                        <td className="py-2 px-4 text-sm font-medium">₹{parseFloat(o.total).toLocaleString('en-IN')}</td>
                                        <td className="py-2 px-4 text-sm text-gray-500">{new Date(o.order_date).toLocaleDateString('en-IN')}</td>
                                    </tr>
                                ))}
                                {(!customer.orders || customer.orders.length === 0) && (
                                    <tr><td colSpan={5} className="text-center py-8 text-gray-400">No orders yet</td></tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </CardContent>
            </Card>

            {/* Payments Table */}
            <Card>
                <CardHeader><CardTitle className="text-base flex items-center gap-2"><CreditCard className="w-5 h-5" /> Payment History ({customer.payments?.length || 0})</CardTitle></CardHeader>
                <CardContent className="p-0">
                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead><tr className="border-b bg-gray-50/80">
                                <th className="text-left py-2 px-4 text-xs font-semibold text-gray-500">Amount</th>
                                <th className="text-left py-2 px-4 text-xs font-semibold text-gray-500">Method</th>
                                <th className="text-left py-2 px-4 text-xs font-semibold text-gray-500">Reference</th>
                                <th className="text-left py-2 px-4 text-xs font-semibold text-gray-500">Date</th>
                            </tr></thead>
                            <tbody>
                                {(customer.payments || []).map((p) => (
                                    <tr key={p.id} className="border-b last:border-0 hover:bg-gray-50/50">
                                        <td className="py-2 px-4 text-sm font-medium text-emerald-600">₹{parseFloat(p.amount).toLocaleString('en-IN')}</td>
                                        <td className="py-2 px-4 text-sm"><Badge variant="secondary" className="uppercase text-xs">{p.payment_method}</Badge></td>
                                        <td className="py-2 px-4 text-sm text-gray-500">{p.reference_number || '—'}</td>
                                        <td className="py-2 px-4 text-sm text-gray-500">{new Date(p.payment_date).toLocaleDateString('en-IN')}</td>
                                    </tr>
                                ))}
                                {(!customer.payments || customer.payments.length === 0) && (
                                    <tr><td colSpan={4} className="text-center py-8 text-gray-400">No payments yet</td></tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </CardContent>
            </Card>

            <InvoiceModal 
                orderId={selectedOrderId} 
                open={!!selectedOrderId} 
                onOpenChange={(open) => !open && setSelectedOrderId(null)} 
            />
        </div>
    );
}
