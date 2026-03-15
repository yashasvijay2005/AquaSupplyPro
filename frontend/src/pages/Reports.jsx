// AquaSupply Pro - Reports Page
import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { FileText, Download, Calendar, DollarSign, Users, Package, Loader2 } from 'lucide-react';
import api from '@/services/api';
import * as XLSX from 'xlsx';

export default function Reports() {
    const [activeReport, setActiveReport] = useState('daily');
    const [reportData, setReportData] = useState(null);
    const [loading, setLoading] = useState(false);
    const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
    const [month, setMonth] = useState(String(new Date().getMonth() + 1));
    const [year, setYear] = useState(String(new Date().getFullYear()));

    const fetchReport = async () => {
        setLoading(true);
        try {
            let res;
            switch (activeReport) {
                case 'daily': res = await api.get('/reports/daily', { params: { date } }); break;
                case 'monthly': res = await api.get('/reports/monthly', { params: { month, year } }); break;
                case 'outstanding': res = await api.get('/reports/outstanding'); break;
                case 'product-sales': res = await api.get('/reports/product-sales'); break;
            }
            setReportData(res.data);
        } catch (err) { alert('Error fetching report'); }
        finally { setLoading(false); }
    };

    const exportCSV = (data, filename) => {
        if (!data || data.length === 0) return;
        const headers = Object.keys(data[0]).join(',');
        const rows = data.map(r => Object.values(r).join(','));
        const csv = [headers, ...rows].join('\n');
        const blob = new Blob([csv], { type: 'text/csv' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url; a.download = `${filename}.csv`; a.click();
        URL.revokeObjectURL(url);
    };

    const exportExcel = (data, filename) => {
        if (!data || data.length === 0) return;
        const ws = XLSX.utils.json_to_sheet(data);
        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, 'Report');
        XLSX.writeFile(wb, `${filename}.xlsx`);
    };

    const getExportData = () => {
        if (!reportData) return [];
        if (activeReport === 'daily' || activeReport === 'monthly') return reportData.orders || [];
        return Array.isArray(reportData) ? reportData : [];
    };

    const reports = [
        { id: 'daily', label: 'Daily Sales', icon: Calendar, color: 'from-sky-500 to-blue-600' },
        { id: 'monthly', label: 'Monthly Sales', icon: DollarSign, color: 'from-violet-500 to-purple-600' },
        { id: 'outstanding', label: 'Outstanding', icon: Users, color: 'from-amber-500 to-orange-600' },
        { id: 'product-sales', label: 'Product Sales', icon: Package, color: 'from-emerald-500 to-green-600' },
    ];

    return (
        <div className="space-y-6">
            <div><h1 className="text-2xl font-bold text-gray-900">Reports</h1><p className="text-sm text-gray-500 mt-1">Generate and export business reports</p></div>

            {/* Report Type Selector */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                {reports.map((r) => {
                    const Icon = r.icon;
                    const isActive = activeReport === r.id;
                    return (
                        <button key={r.id} onClick={() => { setActiveReport(r.id); setReportData(null); }}
                            className={`p-4 rounded-xl border-2 transition-all duration-200 text-left ${isActive ? 'border-sky-500 bg-sky-50 shadow-md' : 'border-gray-200 hover:border-gray-300 bg-white'}`}>
                            <div className={`w-10 h-10 rounded-lg flex items-center justify-center bg-gradient-to-br ${r.color} mb-2`}>
                                <Icon className="w-5 h-5 text-white" />
                            </div>
                            <p className={`text-sm font-semibold ${isActive ? 'text-sky-700' : 'text-gray-700'}`}>{r.label}</p>
                        </button>
                    );
                })}
            </div>

            {/* Filters */}
            <Card>
                <CardContent className="p-4">
                    <div className="flex flex-wrap items-end gap-4">
                        {activeReport === 'daily' && (
                            <div className="space-y-1"><Label className="text-xs">Date</Label><Input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="w-44" /></div>
                        )}
                        {activeReport === 'monthly' && (<>
                            <div className="space-y-1"><Label className="text-xs">Month</Label>
                                <Select value={month} onValueChange={setMonth}><SelectTrigger className="w-32"><SelectValue /></SelectTrigger>
                                    <SelectContent>{['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'].map((m, i) => <SelectItem key={i} value={String(i + 1)}>{m}</SelectItem>)}</SelectContent>
                                </Select>
                            </div>
                            <div className="space-y-1"><Label className="text-xs">Year</Label><Input value={year} onChange={(e) => setYear(e.target.value)} className="w-24" /></div>
                        </>)}
                        <Button onClick={fetchReport} disabled={loading} className="bg-gradient-to-r from-sky-500 to-blue-600">
                            {loading ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <FileText className="w-4 h-4 mr-2" />}Generate Report
                        </Button>
                        {reportData && (
                            <div className="flex gap-2 ml-auto">
                                <Button variant="outline" size="sm" onClick={() => exportCSV(getExportData(), `${activeReport}-report`)}><Download className="w-3 h-3 mr-1" />CSV</Button>
                                <Button variant="outline" size="sm" onClick={() => exportExcel(getExportData(), `${activeReport}-report`)}><Download className="w-3 h-3 mr-1" />Excel</Button>
                            </div>
                        )}
                    </div>
                </CardContent>
            </Card>

            {/* Report Results */}
            {reportData && (
                <Card>
                    <CardHeader>
                        <CardTitle className="text-base">
                            {activeReport === 'daily' && `Daily Report — ${new Date(reportData.date).toLocaleDateString('en-IN')}`}
                            {activeReport === 'monthly' && `Monthly Report — ${['', 'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][reportData.month]} ${reportData.year}`}
                            {activeReport === 'outstanding' && 'Customer Outstanding Report'}
                            {activeReport === 'product-sales' && 'Product Sales Report'}
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        {/* Summary bar for daily/monthly */}
                        {(activeReport === 'daily' || activeReport === 'monthly') && reportData.summary && (
                            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
                                <div className="p-3 rounded-lg bg-sky-50"><p className="text-xs text-gray-500">Orders</p><p className="text-lg font-bold">{reportData.summary.total_orders}</p></div>
                                <div className="p-3 rounded-lg bg-emerald-50"><p className="text-xs text-gray-500">Sales</p><p className="text-lg font-bold text-emerald-600">₹{parseFloat(reportData.summary.total_sales).toLocaleString('en-IN')}</p></div>
                                <div className="p-3 rounded-lg bg-violet-50"><p className="text-xs text-gray-500">Cartons Sold</p><p className="text-lg font-bold">{reportData.summary.total_cartons}</p></div>
                                <div className="p-3 rounded-lg bg-amber-50"><p className="text-xs text-gray-500">Collected</p><p className="text-lg font-bold text-amber-600">₹{parseFloat(reportData.summary.total_collected).toLocaleString('en-IN')}</p></div>
                            </div>
                        )}

                        {/* Data Table */}
                        <div className="overflow-x-auto">
                            <table className="w-full text-sm">
                                <thead><tr className="border-b bg-gray-50/80">
                                    {activeReport === 'daily' && <><th className="text-left py-2 px-3 text-xs text-gray-500">Customer</th><th className="text-left py-2 px-3 text-xs text-gray-500">Product</th><th className="text-left py-2 px-3 text-xs text-gray-500">Cartons</th><th className="text-right py-2 px-3 text-xs text-gray-500">Total</th></>}
                                    {activeReport === 'monthly' && <><th className="text-left py-2 px-3 text-xs text-gray-500">Date</th><th className="text-left py-2 px-3 text-xs text-gray-500">Customer</th><th className="text-left py-2 px-3 text-xs text-gray-500">Product</th><th className="text-left py-2 px-3 text-xs text-gray-500">Cartons</th><th className="text-right py-2 px-3 text-xs text-gray-500">Total</th></>}
                                    {activeReport === 'outstanding' && <><th className="text-left py-2 px-3 text-xs text-gray-500">Customer</th><th className="text-left py-2 px-3 text-xs text-gray-500">Phone</th><th className="text-right py-2 px-3 text-xs text-gray-500">Orders</th><th className="text-right py-2 px-3 text-xs text-gray-500">Paid</th><th className="text-right py-2 px-3 text-xs text-gray-500">Outstanding</th></>}
                                    {activeReport === 'product-sales' && <><th className="text-left py-2 px-3 text-xs text-gray-500">Product</th><th className="text-left py-2 px-3 text-xs text-gray-500">Size</th><th className="text-right py-2 px-3 text-xs text-gray-500">Sold</th><th className="text-right py-2 px-3 text-xs text-gray-500">Revenue</th><th className="text-right py-2 px-3 text-xs text-gray-500">Stock</th></>}
                                </tr></thead>
                                <tbody>
                                    {(activeReport === 'daily' ? reportData.orders : activeReport === 'monthly' ? reportData.orders : reportData).map((r, i) => (
                                        <tr key={i} className="border-b last:border-0 hover:bg-gray-50/50">
                                            {activeReport === 'daily' && <><td className="py-2 px-3">{r.customer_name}</td><td className="py-2 px-3">{r.product_name} ({r.size})</td><td className="py-2 px-3">{r.cartons}</td><td className="py-2 px-3 text-right font-semibold">₹{parseFloat(r.total).toLocaleString('en-IN')}</td></>}
                                            {activeReport === 'monthly' && <><td className="py-2 px-3 text-gray-500">{new Date(r.order_date).toLocaleDateString('en-IN')}</td><td className="py-2 px-3">{r.customer_name}</td><td className="py-2 px-3">{r.product_name}</td><td className="py-2 px-3">{r.cartons}</td><td className="py-2 px-3 text-right font-semibold">₹{parseFloat(r.total).toLocaleString('en-IN')}</td></>}
                                            {activeReport === 'outstanding' && <><td className="py-2 px-3 font-medium">{r.name}<br /><span className="text-xs text-gray-500">{r.shop_name}</span></td><td className="py-2 px-3 text-gray-500">{r.phone}</td><td className="py-2 px-3 text-right">₹{r.total_orders.toLocaleString('en-IN')}</td><td className="py-2 px-3 text-right text-emerald-600">₹{r.total_paid.toLocaleString('en-IN')}</td><td className="py-2 px-3 text-right font-bold text-red-600">₹{r.outstanding.toLocaleString('en-IN')}</td></>}
                                            {activeReport === 'product-sales' && <><td className="py-2 px-3 font-medium">{r.product_name}</td><td className="py-2 px-3"><Badge variant="secondary">{r.size}</Badge></td><td className="py-2 px-3 text-right">{r.total_cartons_sold} cartons</td><td className="py-2 px-3 text-right font-semibold text-sky-600">₹{parseFloat(r.total_revenue).toLocaleString('en-IN')}</td><td className="py-2 px-3 text-right">{r.stock_cartons}</td></>}
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </CardContent>
                </Card>
            )}
        </div>
    );
}
