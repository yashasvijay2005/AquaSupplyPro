// AquaSupply Pro - Customers Page
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Plus, Search, Edit, Trash2, Eye, Phone, MapPin, ChevronLeft, ChevronRight, Users, Loader2 } from 'lucide-react';
import api from '@/services/api';

const TYPES = ['shop', 'hotel', 'restaurant', 'office', 'event_organizer', 'other'];

export default function Customers() {
    const [customers, setCustomers] = useState([]);
    const [total, setTotal] = useState(0);
    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [search, setSearch] = useState('');
    const [loading, setLoading] = useState(true);
    const [dialogOpen, setDialogOpen] = useState(false);
    const [editCustomer, setEditCustomer] = useState(null);
    const [formData, setFormData] = useState({ name: '', shop_name: '', phone: '', email: '', address: '', customer_type: 'shop', credit_limit: 0 });
    const [saving, setSaving] = useState(false);
    const navigate = useNavigate();

    useEffect(() => { fetchCustomers(); }, [page, search]);

    const fetchCustomers = async () => {
        setLoading(true);
        try {
            const res = await api.get('/customers', { params: { search, page, limit: 10 } });
            setCustomers(res.data.data);
            setTotal(res.data.total);
            setTotalPages(res.data.totalPages);
        } catch (err) { console.error(err); }
        finally { setLoading(false); }
    };

    const openDialog = (customer = null) => {
        if (customer) {
            setEditCustomer(customer);
            setFormData({
                name: customer.name, shop_name: customer.shop_name || '', phone: customer.phone || '',
                email: customer.email || '', address: customer.address || '', customer_type: customer.customer_type || 'shop',
                credit_limit: customer.credit_limit || 0, status: customer.status || 'active'
            });
        } else {
            setEditCustomer(null);
            setFormData({ name: '', shop_name: '', phone: '', email: '', address: '', customer_type: 'shop', credit_limit: 0 });
        }
        setDialogOpen(true);
    };

    const handleSave = async () => {
        setSaving(true);
        try {
            if (editCustomer) {
                await api.put(`/customers/${editCustomer.id}`, formData);
            } else {
                await api.post('/customers', formData);
            }
            setDialogOpen(false);
            fetchCustomers();
        } catch (err) { alert(err.response?.data?.error || 'Error saving customer'); }
        finally { setSaving(false); }
    };

    const handleDelete = async (id) => {
        if (!confirm('Are you sure you want to delete this customer?')) return;
        try {
            await api.delete(`/customers/${id}`);
            fetchCustomers();
        } catch (err) { alert(err.response?.data?.error || 'Cannot delete customer with existing orders.'); }
    };

    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Customers</h1>
                    <p className="text-sm text-gray-500 mt-1">{total} total customers</p>
                </div>
                <Button onClick={() => openDialog()} className="bg-gradient-to-r from-sky-500 to-blue-600 shadow-lg shadow-sky-500/20">
                    <Plus className="w-4 h-4 mr-2" /> Add Customer
                </Button>
            </div>

            {/* Search */}
            <div className="relative max-w-md">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <Input
                    placeholder="Search by name, shop, or phone..."
                    value={search}
                    onChange={(e) => { setSearch(e.target.value); setPage(1); }}
                    className="pl-10"
                />
            </div>

            {/* Table */}
            <Card>
                <CardContent className="p-0">
                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead>
                                <tr className="border-b bg-gray-50/80">
                                    <th className="text-left py-3 px-4 text-xs font-semibold text-gray-500 uppercase">Name</th>
                                    <th className="text-left py-3 px-4 text-xs font-semibold text-gray-500 uppercase hidden md:table-cell">Phone</th>
                                    <th className="text-left py-3 px-4 text-xs font-semibold text-gray-500 uppercase hidden lg:table-cell">Type</th>
                                    <th className="text-left py-3 px-4 text-xs font-semibold text-gray-500 uppercase hidden lg:table-cell">Credit Limit</th>
                                    <th className="text-left py-3 px-4 text-xs font-semibold text-gray-500 uppercase">Status</th>
                                    <th className="text-right py-3 px-4 text-xs font-semibold text-gray-500 uppercase">Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {loading ? (
                                    <tr><td colSpan={6} className="text-center py-12"><Loader2 className="w-6 h-6 animate-spin mx-auto text-gray-400" /></td></tr>
                                ) : customers.length === 0 ? (
                                    <tr><td colSpan={6} className="text-center py-12 text-gray-400"><Users className="w-8 h-8 mx-auto mb-2" />No customers found</td></tr>
                                ) : (
                                    customers.map((c) => (
                                        <tr key={c.id} className="border-b last:border-0 hover:bg-gray-50/50 transition-colors">
                                            <td className="py-3 px-4">
                                                <div>
                                                    <p className="font-medium text-gray-900">{c.name}</p>
                                                    {c.shop_name && <p className="text-xs text-gray-500">{c.shop_name}</p>}
                                                </div>
                                            </td>
                                            <td className="py-3 px-4 text-sm text-gray-600 hidden md:table-cell">{c.phone || '—'}</td>
                                            <td className="py-3 px-4 hidden lg:table-cell">
                                                <Badge variant="secondary" className="capitalize text-xs">{c.customer_type?.replace('_', ' ')}</Badge>
                                            </td>
                                            <td className="py-3 px-4 text-sm text-gray-600 hidden lg:table-cell">₹{parseFloat(c.credit_limit || 0).toLocaleString('en-IN')}</td>
                                            <td className="py-3 px-4">
                                                <Badge variant={c.status === 'active' ? 'success' : 'secondary'} className="capitalize">{c.status}</Badge>
                                            </td>
                                            <td className="py-3 px-4">
                                                <div className="flex items-center justify-end gap-1">
                                                    <Button variant="ghost" size="icon" onClick={() => navigate(`/customers/${c.id}`)} title="View"><Eye className="w-4 h-4" /></Button>
                                                    <Button variant="ghost" size="icon" onClick={() => openDialog(c)} title="Edit"><Edit className="w-4 h-4" /></Button>
                                                    <Button variant="ghost" size="icon" onClick={() => handleDelete(c.id)} className="text-red-500 hover:text-red-700" title="Delete"><Trash2 className="w-4 h-4" /></Button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>

                    {/* Pagination */}
                    {totalPages > 1 && (
                        <div className="flex items-center justify-between px-4 py-3 border-t">
                            <p className="text-sm text-gray-500">Page {page} of {totalPages}</p>
                            <div className="flex gap-1">
                                <Button variant="outline" size="sm" onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1}>
                                    <ChevronLeft className="w-4 h-4" />
                                </Button>
                                <Button variant="outline" size="sm" onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page === totalPages}>
                                    <ChevronRight className="w-4 h-4" />
                                </Button>
                            </div>
                        </div>
                    )}
                </CardContent>
            </Card>

            {/* Add/Edit Dialog */}
            <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
                <DialogContent className="sm:max-w-lg max-h-[90vh] overflow-y-auto">
                    <DialogHeader>
                        <DialogTitle>{editCustomer ? 'Edit Customer' : 'Add New Customer'}</DialogTitle>
                    </DialogHeader>
                    <div className="space-y-4 py-4">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label>Name *</Label>
                                <Input value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} placeholder="Customer name" />
                            </div>
                            <div className="space-y-2">
                                <Label>Shop Name</Label>
                                <Input value={formData.shop_name} onChange={(e) => setFormData({ ...formData, shop_name: e.target.value })} placeholder="Shop/Business name" />
                            </div>
                            <div className="space-y-2">
                                <Label>Phone</Label>
                                <Input value={formData.phone} onChange={(e) => setFormData({ ...formData, phone: e.target.value })} placeholder="Phone number" />
                            </div>
                            <div className="space-y-2">
                                <Label>Email</Label>
                                <Input type="email" value={formData.email} onChange={(e) => setFormData({ ...formData, email: e.target.value })} placeholder="Email" />
                            </div>
                            <div className="space-y-2">
                                <Label>Type</Label>
                                <Select value={formData.customer_type} onValueChange={(v) => setFormData({ ...formData, customer_type: v })}>
                                    <SelectTrigger><SelectValue /></SelectTrigger>
                                    <SelectContent>
                                        {TYPES.map(t => <SelectItem key={t} value={t} className="capitalize">{t.replace('_', ' ')}</SelectItem>)}
                                    </SelectContent>
                                </Select>
                            </div>
                            <div className="space-y-2">
                                <Label>Credit Limit (₹)</Label>
                                <Input type="number" value={formData.credit_limit} onChange={(e) => setFormData({ ...formData, credit_limit: parseFloat(e.target.value) || 0 })} />
                            </div>
                        </div>
                        <div className="space-y-2">
                            <Label>Address</Label>
                            <textarea
                                className="flex w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 min-h-[80px] resize-none"
                                value={formData.address}
                                onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                                placeholder="Full address"
                            />
                        </div>
                    </div>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setDialogOpen(false)}>Cancel</Button>
                        <Button onClick={handleSave} disabled={saving || !formData.name} className="bg-gradient-to-r from-sky-500 to-blue-600">
                            {saving ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : null}
                            {editCustomer ? 'Update' : 'Create'}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
}
