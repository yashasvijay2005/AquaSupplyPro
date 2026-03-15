// AquaSupply Pro - Analytics Page
import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Loader2, TrendingUp, Users, Package, BarChart3 } from 'lucide-react';
import {
    AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
    PieChart, Pie, Cell, Legend, LineChart, Line
} from 'recharts';
import api from '@/services/api';

const COLORS = ['#0EA5E9', '#6366F1', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#EC4899', '#14B8A6'];
const MONTHS_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export default function Analytics() {
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => { fetchData(); }, []);

    const fetchData = async () => {
        try {
            const res = await api.get('/dashboard');
            setData(res.data);
        } catch (err) { console.error(err); }
        finally { setLoading(false); }
    };

    if (loading) return <div className="flex justify-center py-20"><Loader2 className="w-10 h-10 animate-spin text-gray-400" /></div>;

    const revenueData = (data?.monthlyRevenue || []).map((m) => ({
        name: MONTHS_SHORT[m.month - 1],
        revenue: parseFloat(m.revenue),
        orders: m.orders,
    }));

    const topProducts = (data?.topProducts || []).map((p) => ({
        name: p.product_name,
        revenue: parseFloat(p.total_revenue),
        cartons: parseInt(p.total_cartons),
    }));

    const topCustomers = (data?.topCustomers || []).map((c) => ({
        name: c.name,
        value: parseFloat(c.total_orders),
        orders: c.order_count,
    }));

    // Calculate growth
    const revenueGrowth = revenueData.length >= 2
        ? ((revenueData[revenueData.length - 1].revenue - revenueData[revenueData.length - 2].revenue) / (revenueData[revenueData.length - 2].revenue || 1) * 100).toFixed(1)
        : 0;

    return (
        <div className="space-y-6">
            <div><h1 className="text-2xl font-bold text-gray-900">Analytics</h1><p className="text-sm text-gray-500 mt-1">Deep dive into your business performance</p></div>

            {/* Summary Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <Card className="stat-card border-0 shadow-md">
                    <CardContent className="p-5">
                        <div className="flex items-center gap-3">
                            <div className="p-2.5 rounded-xl bg-gradient-to-br from-sky-500 to-blue-600"><TrendingUp className="w-5 h-5 text-white" /></div>
                            <div><p className="text-xs text-gray-500">Revenue Growth</p><p className="text-xl font-bold text-gray-900">{revenueGrowth}%</p></div>
                        </div>
                    </CardContent>
                </Card>
                <Card className="stat-card border-0 shadow-md">
                    <CardContent className="p-5">
                        <div className="flex items-center gap-3">
                            <div className="p-2.5 rounded-xl bg-gradient-to-br from-violet-500 to-purple-600"><BarChart3 className="w-5 h-5 text-white" /></div>
                            <div><p className="text-xs text-gray-500">Total Revenue (YTD)</p><p className="text-xl font-bold text-gray-900">₹{revenueData.reduce((s, m) => s + m.revenue, 0).toLocaleString('en-IN')}</p></div>
                        </div>
                    </CardContent>
                </Card>
                <Card className="stat-card border-0 shadow-md">
                    <CardContent className="p-5">
                        <div className="flex items-center gap-3">
                            <div className="p-2.5 rounded-xl bg-gradient-to-br from-emerald-500 to-green-600"><Package className="w-5 h-5 text-white" /></div>
                            <div><p className="text-xs text-gray-500">Products Sold</p><p className="text-xl font-bold text-gray-900">{topProducts.reduce((s, p) => s + p.cartons, 0).toLocaleString()} cartons</p></div>
                        </div>
                    </CardContent>
                </Card>
                <Card className="stat-card border-0 shadow-md">
                    <CardContent className="p-5">
                        <div className="flex items-center gap-3">
                            <div className="p-2.5 rounded-xl bg-gradient-to-br from-amber-500 to-orange-600"><Users className="w-5 h-5 text-white" /></div>
                            <div><p className="text-xs text-gray-500">Active Customers</p><p className="text-xl font-bold text-gray-900">{data?.totalCustomers || 0}</p></div>
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Revenue Trend - Area Chart */}
            <Card>
                <CardHeader><CardTitle className="text-base">Revenue Trend</CardTitle></CardHeader>
                <CardContent>
                    <ResponsiveContainer width="100%" height={350}>
                        <AreaChart data={revenueData}>
                            <defs>
                                <linearGradient id="revenueGrad" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="0%" stopColor="#0EA5E9" stopOpacity={0.3} />
                                    <stop offset="95%" stopColor="#0EA5E9" stopOpacity={0} />
                                </linearGradient>
                            </defs>
                            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                            <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                            <YAxis tick={{ fontSize: 12 }} tickFormatter={(v) => `₹${(v / 1000).toFixed(0)}k`} />
                            <Tooltip formatter={(value) => [`₹${value.toLocaleString('en-IN')}`, 'Revenue']}
                                contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 20px rgba(0,0,0,0.1)' }} />
                            <Area type="monotone" dataKey="revenue" stroke="#0EA5E9" strokeWidth={3} fill="url(#revenueGrad)" />
                        </AreaChart>
                    </ResponsiveContainer>
                </CardContent>
            </Card>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Product Revenue Comparison */}
                <Card>
                    <CardHeader><CardTitle className="text-base">Product Revenue Comparison</CardTitle></CardHeader>
                    <CardContent>
                        <ResponsiveContainer width="100%" height={300}>
                            <BarChart data={topProducts}>
                                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                                <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                                <YAxis tick={{ fontSize: 12 }} tickFormatter={(v) => `₹${(v / 1000).toFixed(0)}k`} />
                                <Tooltip formatter={(val, name) => [name === 'revenue' ? `₹${val.toLocaleString('en-IN')}` : val, name === 'revenue' ? 'Revenue' : 'Cartons']}
                                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 20px rgba(0,0,0,0.1)' }} />
                                <Bar dataKey="revenue" fill="url(#prodGrad)" radius={[6, 6, 0, 0]} />
                                <defs><linearGradient id="prodGrad" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="0%" stopColor="#10B981" /><stop offset="100%" stopColor="#059669" />
                                </linearGradient></defs>
                            </BarChart>
                        </ResponsiveContainer>
                    </CardContent>
                </Card>

                {/* Top Customer Distribution */}
                <Card>
                    <CardHeader><CardTitle className="text-base">Top Customer Distribution</CardTitle></CardHeader>
                    <CardContent>
                        <ResponsiveContainer width="100%" height={300}>
                            <PieChart>
                                <Pie data={topCustomers} cx="50%" cy="50%" innerRadius={55} outerRadius={95} paddingAngle={3} dataKey="value">
                                    {topCustomers.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                                </Pie>
                                <Tooltip formatter={(value) => [`₹${value.toLocaleString('en-IN')}`, 'Orders']}
                                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 20px rgba(0,0,0,0.1)' }} />
                                <Legend />
                            </PieChart>
                        </ResponsiveContainer>
                    </CardContent>
                </Card>
            </div>

            {/* Orders Trend */}
            <Card>
                <CardHeader><CardTitle className="text-base">Monthly Order Volume</CardTitle></CardHeader>
                <CardContent>
                    <ResponsiveContainer width="100%" height={300}>
                        <LineChart data={revenueData}>
                            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                            <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                            <YAxis tick={{ fontSize: 12 }} />
                            <Tooltip contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 20px rgba(0,0,0,0.1)' }} />
                            <Line type="monotone" dataKey="orders" stroke="#6366F1" strokeWidth={3} dot={{ r: 5, strokeWidth: 2 }} activeDot={{ r: 7 }} />
                        </LineChart>
                    </ResponsiveContainer>
                </CardContent>
            </Card>
        </div>
    );
}
