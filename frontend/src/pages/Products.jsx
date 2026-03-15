// AquaSupply Pro - Products Page
import { useState, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Plus, Search, Edit, Trash2, Package, AlertTriangle, Loader2, PackagePlus } from 'lucide-react';
import api from '@/services/api';

export default function Products() {
    const [products, setProducts] = useState([]);
    const [search, setSearch] = useState('');
    const [loading, setLoading] = useState(true);
    const [dialogOpen, setDialogOpen] = useState(false);
    const [stockDialogOpen, setStockDialogOpen] = useState(false);
    const [editProduct, setEditProduct] = useState(null);
    const [stockProduct, setStockProduct] = useState(null);
    const [addCartons, setAddCartons] = useState(0);
    const [formData, setFormData] = useState({
        product_name: '', size: '1L', bottles_per_carton: 12,
        price_per_carton: 0, stock_cartons: 0, low_stock_threshold: 10
    });
    const [saving, setSaving] = useState(false);

    useEffect(() => { fetchProducts(); }, [search]);

    const fetchProducts = async () => {
        setLoading(true);
        try {
            const res = await api.get('/products', { params: { search } });
            setProducts(res.data);
        } catch (err) { console.error(err); }
        finally { setLoading(false); }
    };

    const openDialog = (product = null) => {
        if (product) {
            setEditProduct(product);
            setFormData({
                product_name: product.product_name, size: product.size,
                bottles_per_carton: product.bottles_per_carton, price_per_carton: product.price_per_carton,
                stock_cartons: product.stock_cartons, low_stock_threshold: product.low_stock_threshold,
                status: product.status || 'active'
            });
        } else {
            setEditProduct(null);
            setFormData({ product_name: '', size: '1L', bottles_per_carton: 12, price_per_carton: 0, stock_cartons: 0, low_stock_threshold: 10 });
        }
        setDialogOpen(true);
    };

    const handleSave = async () => {
        setSaving(true);
        try {
            if (editProduct) {
                await api.put(`/products/${editProduct.id}`, formData);
            } else {
                await api.post('/products', formData);
            }
            setDialogOpen(false);
            fetchProducts();
        } catch (err) { alert(err.response?.data?.error || 'Error saving product'); }
        finally { setSaving(false); }
    };

    const handleDelete = async (id) => {
        if (!confirm('Delete this product?')) return;
        try { await api.delete(`/products/${id}`); fetchProducts(); }
        catch (err) { alert(err.response?.data?.error || 'Cannot delete product with orders'); }
    };

    const handleAddStock = async () => {
        if (!stockProduct || addCartons <= 0) return;
        try {
            await api.post(`/products/${stockProduct.id}/add-stock`, { cartons: addCartons });
            setStockDialogOpen(false);
            setAddCartons(0);
            fetchProducts();
        } catch (err) { alert('Error adding stock'); }
    };

    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Products</h1>
                    <p className="text-sm text-gray-500 mt-1">{products.length} products</p>
                </div>
                <Button onClick={() => openDialog()} className="bg-gradient-to-r from-sky-500 to-blue-600 shadow-lg shadow-sky-500/20">
                    <Plus className="w-4 h-4 mr-2" /> Add Product
                </Button>
            </div>

            <div className="relative max-w-md">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <Input placeholder="Search products..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-10" />
            </div>

            {/* Product Grid */}
            {loading ? (
                <div className="flex justify-center py-12"><Loader2 className="w-8 h-8 animate-spin text-gray-400" /></div>
            ) : products.length === 0 ? (
                <div className="text-center py-16 text-gray-400"><Package className="w-12 h-12 mx-auto mb-3" /><p>No products found</p></div>
            ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                    {products.map((p) => {
                        const isLow = p.stock_cartons <= p.low_stock_threshold;
                        return (
                            <Card key={p.id} className="stat-card border-0 shadow-md overflow-hidden">
                                <div className={`h-1.5 ${isLow ? 'bg-gradient-to-r from-red-500 to-orange-500' : 'bg-gradient-to-r from-sky-500 to-blue-500'}`} />
                                <CardContent className="p-5">
                                    <div className="flex items-start justify-between mb-3">
                                        <div>
                                            <h3 className="font-semibold text-gray-900">{p.product_name}</h3>
                                            <Badge variant="secondary" className="mt-1">{p.size}</Badge>
                                        </div>
                                        {isLow && <AlertTriangle className="w-5 h-5 text-amber-500 shrink-0" />}
                                    </div>
                                    <div className="space-y-2 text-sm">
                                        <div className="flex justify-between"><span className="text-gray-500">Price/Carton</span><span className="font-semibold">₹{parseFloat(p.price_per_carton).toLocaleString('en-IN')}</span></div>
                                        <div className="flex justify-between"><span className="text-gray-500">Bottles/Carton</span><span className="font-medium">{p.bottles_per_carton}</span></div>
                                        <div className="flex justify-between"><span className="text-gray-500">Stock</span>
                                            <span className={`font-bold ${isLow ? 'text-red-600' : 'text-emerald-600'}`}>{p.stock_cartons} cartons</span>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-1 mt-4 pt-3 border-t">
                                        <Button variant="ghost" size="sm" onClick={() => { setStockProduct(p); setStockDialogOpen(true); }} className="text-xs text-sky-600">
                                            <PackagePlus className="w-3.5 h-3.5 mr-1" />Add Stock
                                        </Button>
                                        <div className="flex-1" />
                                        <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => openDialog(p)}><Edit className="w-3.5 h-3.5" /></Button>
                                        <Button variant="ghost" size="icon" className="h-8 w-8 text-red-500" onClick={() => handleDelete(p.id)}><Trash2 className="w-3.5 h-3.5" /></Button>
                                    </div>
                                </CardContent>
                            </Card>
                        );
                    })}
                </div>
            )}

            {/* Add/Edit Product Dialog */}
            <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
                <DialogContent className="sm:max-w-lg">
                    <DialogHeader><DialogTitle>{editProduct ? 'Edit Product' : 'Add Product'}</DialogTitle></DialogHeader>
                    <div className="space-y-4 py-4">
                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2 col-span-2"><Label>Product Name *</Label><Input value={formData.product_name} onChange={(e) => setFormData({ ...formData, product_name: e.target.value })} /></div>
                            <div className="space-y-2"><Label>Size</Label>
                                <Select value={formData.size} onValueChange={(v) => setFormData({ ...formData, size: v })}>
                                    <SelectTrigger><SelectValue /></SelectTrigger>
                                    <SelectContent><SelectItem value="500ml">500ml</SelectItem><SelectItem value="1L">1L</SelectItem><SelectItem value="2L">2L</SelectItem><SelectItem value="5L">5L</SelectItem></SelectContent>
                                </Select>
                            </div>
                            <div className="space-y-2"><Label>Bottles/Carton</Label><Input type="number" value={formData.bottles_per_carton} onChange={(e) => setFormData({ ...formData, bottles_per_carton: parseInt(e.target.value) || 0 })} /></div>
                            <div className="space-y-2"><Label>Price/Carton (₹)</Label><Input type="number" step="0.01" value={formData.price_per_carton} onChange={(e) => setFormData({ ...formData, price_per_carton: parseFloat(e.target.value) || 0 })} /></div>
                            <div className="space-y-2"><Label>Stock (Cartons)</Label><Input type="number" value={formData.stock_cartons} onChange={(e) => setFormData({ ...formData, stock_cartons: parseInt(e.target.value) || 0 })} /></div>
                            <div className="space-y-2 col-span-2"><Label>Low Stock Threshold</Label><Input type="number" value={formData.low_stock_threshold} onChange={(e) => setFormData({ ...formData, low_stock_threshold: parseInt(e.target.value) || 10 })} /></div>
                        </div>
                    </div>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setDialogOpen(false)}>Cancel</Button>
                        <Button onClick={handleSave} disabled={saving || !formData.product_name} className="bg-gradient-to-r from-sky-500 to-blue-600">
                            {saving ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : null}{editProduct ? 'Update' : 'Create'}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* Add Stock Dialog */}
            <Dialog open={stockDialogOpen} onOpenChange={setStockDialogOpen}>
                <DialogContent className="sm:max-w-sm">
                    <DialogHeader><DialogTitle>Add Stock — {stockProduct?.product_name}</DialogTitle></DialogHeader>
                    <div className="py-4 space-y-2">
                        <Label>Cartons to Add</Label>
                        <Input type="number" min={1} value={addCartons} onChange={(e) => setAddCartons(parseInt(e.target.value) || 0)} autoFocus />
                        <p className="text-xs text-gray-500">Current stock: {stockProduct?.stock_cartons} cartons</p>
                    </div>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setStockDialogOpen(false)}>Cancel</Button>
                        <Button onClick={handleAddStock} disabled={addCartons <= 0} className="bg-gradient-to-r from-sky-500 to-blue-600">Add Stock</Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
}
