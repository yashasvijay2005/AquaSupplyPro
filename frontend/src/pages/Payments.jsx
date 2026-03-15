// AquaSupply Pro - Payments Page
import { useState, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Plus, Search, CreditCard, ChevronLeft, ChevronRight, Loader2 } from 'lucide-react';
import api from '@/services/api';

const METHODS = ['cash', 'upi', 'bank_transfer', 'cheque', 'other'];

export default function Payments() {
    const [payments, setPayments] = useState([]);
    const [total, setTotal] = useState(0);
    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [search, setSearch] = useState('');
    const [loading, setLoading] = useState(true);
    const [dialogOpen, setDialogOpen] = useState(false);
    const [customers, setCustomers] = useState([]);
    const [formData, setFormData] = useState({ customer_id: '', amount: '', payment_method: 'cash', reference_number: '', notes: '', payment_date: new Date().toISOString().split('T')[0] });
    const [saving, setSaving] = useState(false);

    useEffect(() => { fetchPayments(); }, [page, search]);

    const fetchPayments = async () => {
        setLoading(true);
        try {
            const res = await api.get('/payments', { params: { search, page, limit: 15 } });
            setPayments(res.data.data);
            setTotal(res.data.total);
            setTotalPages(res.data.totalPages);
        } catch (err) { console.error(err); }
        finally { setLoading(false); }
    };

    const openDialog = async () => {
        try {
            const res = await api.get('/customers', { params: { limit: 100 } });
            setCustomers(res.data.data || []);
            setFormData({ customer_id: '', amount: '', payment_method: 'cash', reference_number: '', notes: '', payment_date: new Date().toISOString().split('T')[0] });
            setDialogOpen(true);
        } catch (err) { alert('Error loading customers'); }
    };

    const handleSave = async () => {
        if (!formData.customer_id || !formData.amount || parseFloat(formData.amount) <= 0) return;
        setSaving(true);
        try {
            await api.post('/payments', { ...formData, amount: parseFloat(formData.amount) });
            setDialogOpen(false);
            fetchPayments();
        } catch (err) { alert(err.response?.data?.error || 'Error recording payment'); }
        finally { setSaving(false); }
    };

    const methodColors = { cash: 'success', upi: 'default', bank_transfer: 'secondary', cheque: 'warning', other: 'outline' };

    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Payments</h1>
                    <p className="text-sm text-gray-500 mt-1">{total} payment records</p>
                </div>
                <Button onClick={openDialog} className="bg-gradient-to-r from-emerald-500 to-green-600 shadow-lg shadow-emerald-500/20">
                    <Plus className="w-4 h-4 mr-2" /> Record Payment
                </Button>
            </div>

            <div className="relative max-w-md">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <Input placeholder="Search by customer or reference..." value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} className="pl-10" />
            </div>

            <Card>
                <CardContent className="p-0">
                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead><tr className="border-b bg-gray-50/80">
                                <th className="text-left py-3 px-4 text-xs font-semibold text-gray-500 uppercase">Customer</th>
                                <th className="text-left py-3 px-4 text-xs font-semibold text-gray-500 uppercase">Amount</th>
                                <th className="text-left py-3 px-4 text-xs font-semibold text-gray-500 uppercase hidden md:table-cell">Method</th>
                                <th className="text-left py-3 px-4 text-xs font-semibold text-gray-500 uppercase hidden lg:table-cell">Reference</th>
                                <th className="text-left py-3 px-4 text-xs font-semibold text-gray-500 uppercase">Date</th>
                            </tr></thead>
                            <tbody>
                                {loading ? (
                                    <tr><td colSpan={5} className="text-center py-12"><Loader2 className="w-6 h-6 animate-spin mx-auto text-gray-400" /></td></tr>
                                ) : payments.length === 0 ? (
                                    <tr><td colSpan={5} className="text-center py-12 text-gray-400"><CreditCard className="w-8 h-8 mx-auto mb-2" />No payments found</td></tr>
                                ) : payments.map((p) => (
                                    <tr key={p.id} className="border-b last:border-0 hover:bg-gray-50/50 transition-colors">
                                        <td className="py-3 px-4"><p className="text-sm font-medium">{p.customer_name}</p>{p.shop_name && <p className="text-xs text-gray-500">{p.shop_name}</p>}</td>
                                        <td className="py-3 px-4 text-sm font-bold text-emerald-600">₹{parseFloat(p.amount).toLocaleString('en-IN')}</td>
                                        <td className="py-3 px-4 hidden md:table-cell"><Badge variant={methodColors[p.payment_method]} className="uppercase text-xs">{p.payment_method?.replace('_', ' ')}</Badge></td>
                                        <td className="py-3 px-4 text-sm text-gray-500 hidden lg:table-cell">{p.reference_number || '—'}</td>
                                        <td className="py-3 px-4 text-sm text-gray-500">{new Date(p.payment_date).toLocaleDateString('en-IN')}</td>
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

            {/* Record Payment Dialog */}
            <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
                <DialogContent className="sm:max-w-lg">
                    <DialogHeader><DialogTitle>Record Payment</DialogTitle></DialogHeader>
                    <div className="space-y-4 py-4">
                        <div className="space-y-2">
                            <Label>Customer *</Label>
                            <Select value={formData.customer_id} onValueChange={(v) => setFormData({ ...formData, customer_id: v })}>
                                <SelectTrigger><SelectValue placeholder="Select customer" /></SelectTrigger>
                                <SelectContent>{customers.map((c) => <SelectItem key={c.id} value={String(c.id)}>{c.name}{c.shop_name ? ` — ${c.shop_name}` : ''}</SelectItem>)}</SelectContent>
                            </Select>
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2"><Label>Amount (₹) *</Label><Input type="number" step="0.01" min="0" value={formData.amount} onChange={(e) => setFormData({ ...formData, amount: e.target.value })} placeholder="0.00" /></div>
                            <div className="space-y-2"><Label>Method</Label>
                                <Select value={formData.payment_method} onValueChange={(v) => setFormData({ ...formData, payment_method: v })}>
                                    <SelectTrigger><SelectValue /></SelectTrigger>
                                    <SelectContent>{METHODS.map(m => <SelectItem key={m} value={m} className="capitalize">{m.replace('_', ' ')}</SelectItem>)}</SelectContent>
                                </Select>
                            </div>
                            <div className="space-y-2"><Label>Reference #</Label><Input value={formData.reference_number} onChange={(e) => setFormData({ ...formData, reference_number: e.target.value })} placeholder="UPI/NEFT ref" /></div>
                            <div className="space-y-2"><Label>Date</Label><Input type="date" value={formData.payment_date} onChange={(e) => setFormData({ ...formData, payment_date: e.target.value })} /></div>
                        </div>
                        <div className="space-y-2"><Label>Notes</Label><Input value={formData.notes} onChange={(e) => setFormData({ ...formData, notes: e.target.value })} placeholder="Optional notes" /></div>
                    </div>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setDialogOpen(false)}>Cancel</Button>
                        <Button onClick={handleSave} disabled={saving || !formData.customer_id || !formData.amount} className="bg-gradient-to-r from-emerald-500 to-green-600">
                            {saving ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : null}Record Payment
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
}
