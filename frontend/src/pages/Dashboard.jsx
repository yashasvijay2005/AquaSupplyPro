// AquaSupply Pro - Dashboard Page
import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
    DollarSign, ShoppingCart, Users, AlertTriangle,
    TrendingUp, Package, ArrowUpRight, ArrowDownRight
} from 'lucide-react';
import {
    BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
    PieChart, Pie, Cell, LineChart, Line, Legend
} from 'recharts';
import api from '@/services/api';

const COLORS = ['#0EA5E9', '#6366F1', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6'];
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export default function Dashboard() {
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchDashboard();
    }, []);

    const fetchDashboard = async () => {
        try {
            const res = await api.get('/dashboard');
            setStats(res.data);
        } catch (err) {
            console.error('Dashboard fetch error:', err);
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center h-64">
                <div className="w-10 h-10 border-4 border-sky-200 border-t-sky-500 rounded-full animate-spin" />
            </div>
        );
    }

    const revenueData = (stats?.monthlyRevenue || []).map((m) => ({
        name: MONTHS[m.month - 1],
        revenue: parseFloat(m.revenue),
        orders: m.orders,
    }));

    const topProductsData = (stats?.topProducts || []).map((p) => ({
        name: `${p.product_name}`,
        value: parseFloat(p.total_revenue),
        cartons: p.total_cartons,
    }));

    const topCustomersData = (stats?.topCustomers || []).map((c) => ({
        name: c.name,
        orders: parseFloat(c.total_orders),
        count: c.order_count,
    }));

    return (
        <div className="space-y-6">
            {/* Page Title */}
            <div>
                <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
                <p className="text-sm text-gray-500 mt-1">Welcome back! Here's your business overview.</p>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <StatCard
                    title="Today's Sales"
                    value={`₹${(stats?.today?.sales || 0).toLocaleString('en-IN')}`}
                    subtitle={`${stats?.today?.orders || 0} orders`}
                    icon={DollarSign}
                    gradient="from-sky-500 to-blue-600"
                    trend="+12%"
                    trendUp={true}
                />
                <StatCard
                    title="Total Customers"
                    value={stats?.totalCustomers || 0}
                    subtitle="Active accounts"
                    icon={Users}
                    gradient="from-violet-500 to-purple-600"
                    trend="+3"
                    trendUp={true}
                />
                <StatCard
                    title="Pending Payments"
                    value={`₹${(stats?.pendingPayments || 0).toLocaleString('en-IN')}`}
                    subtitle="Outstanding balance"
                    icon={ShoppingCart}
                    gradient="from-amber-500 to-orange-600"
                    trend=""
                    trendUp={false}
                />
                <StatCard
                    title="Low Stock Alerts"
                    value={stats?.lowStockProducts?.length || 0}
                    subtitle="Products below threshold"
                    icon={AlertTriangle}
                    gradient="from-rose-500 to-red-600"
                    alert={stats?.lowStockProducts?.length > 0}
                />
            </div>

            {/* Low Stock Alert Cards */}
            {stats?.lowStockProducts?.length > 0 && (
                <Card className="border-amber-200 bg-amber-50/50">
                    <CardHeader className="pb-3">
                        <CardTitle className="text-base flex items-center gap-2 text-amber-800">
                            <AlertTriangle className="w-5 h-5" /> Low Stock Products
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="flex flex-wrap gap-2">
                            {stats.lowStockProducts.map((p) => (
                                <Badge key={p.id} variant="warning" className="px-3 py-1.5">
                                    {p.product_name} ({p.size}) — {p.stock_cartons} cartons left
                                </Badge>
                            ))}
                        </div>
                    </CardContent>
                </Card>
            )}

            {/* Charts Row */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Monthly Revenue Chart */}
                <Card>
                    <CardHeader>
                        <CardTitle className="text-base font-semibold">Monthly Revenue</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <ResponsiveContainer width="100%" height={300}>
                            <BarChart data={revenueData}>
                                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                                <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                                <YAxis tick={{ fontSize: 12 }} tickFormatter={(v) => `₹${(v / 1000).toFixed(0)}k`} />
                                <Tooltip
                                    formatter={(value) => [`₹${value.toLocaleString('en-IN')}`, 'Revenue']}
                                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 20px rgba(0,0,0,0.1)' }}
                                />
                                <Bar dataKey="revenue" fill="url(#blueGradient)" radius={[6, 6, 0, 0]} />
                                <defs>
                                    <linearGradient id="blueGradient" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="0%" stopColor="#0EA5E9" />
                                        <stop offset="100%" stopColor="#3B82F6" />
                                    </linearGradient>
                                </defs>
                            </BarChart>
                        </ResponsiveContainer>
                    </CardContent>
                </Card>

                {/* Top Products Pie Chart */}
                <Card>
                    <CardHeader>
                        <CardTitle className="text-base font-semibold">Top Selling Products</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <ResponsiveContainer width="100%" height={300}>
                            <PieChart>
                                <Pie
                                    data={topProductsData}
                                    cx="50%"
                                    cy="50%"
                                    innerRadius={60}
                                    outerRadius={100}
                                    paddingAngle={4}
                                    dataKey="value"
                                >
                                    {topProductsData.map((_, index) => (
                                        <Cell key={index} fill={COLORS[index % COLORS.length]} />
                                    ))}
                                </Pie>
                                <Tooltip
                                    formatter={(value) => [`₹${value.toLocaleString('en-IN')}`, 'Revenue']}
                                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 20px rgba(0,0,0,0.1)' }}
                                />
                                <Legend />
                            </PieChart>
                        </ResponsiveContainer>
                    </CardContent>
                </Card>
            </div>

            {/* Top Customers */}
            <Card>
                <CardHeader>
                    <CardTitle className="text-base font-semibold">Top Customers</CardTitle>
                </CardHeader>
                <CardContent>
                    <ResponsiveContainer width="100%" height={300}>
                        <BarChart data={topCustomersData} layout="vertical">
                            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                            <XAxis type="number" tick={{ fontSize: 12 }} tickFormatter={(v) => `₹${(v / 1000).toFixed(0)}k`} />
                            <YAxis dataKey="name" type="category" width={120} tick={{ fontSize: 12 }} />
                            <Tooltip
                                formatter={(value) => [`₹${value.toLocaleString('en-IN')}`, 'Total Orders']}
                                contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 20px rgba(0,0,0,0.1)' }}
                            />
                            <Bar dataKey="orders" fill="url(#purpleGradient)" radius={[0, 6, 6, 0]} />
                            <defs>
                                <linearGradient id="purpleGradient" x1="0" y1="0" x2="1" y2="0">
                                    <stop offset="0%" stopColor="#8B5CF6" />
                                    <stop offset="100%" stopColor="#6366F1" />
                                </linearGradient>
                            </defs>
                        </BarChart>
                    </ResponsiveContainer>
                </CardContent>
            </Card>
        </div>
    );
}

function StatCard({ title, value, subtitle, icon: Icon, gradient, trend, trendUp, alert }) {
    return (
        <Card className="stat-card overflow-hidden border-0 shadow-md">
            <CardContent className="p-5">
                <div className="flex items-start justify-between">
                    <div className="flex-1">
                        <p className="text-sm font-medium text-gray-500">{title}</p>
                        <p className="text-2xl font-bold text-gray-900 mt-1">{value}</p>
                        <div className="flex items-center gap-2 mt-2">
                            <p className="text-xs text-gray-400">{subtitle}</p>
                            {trend && (
                                <span className={`flex items-center text-xs font-semibold ${trendUp ? 'text-emerald-600' : 'text-red-500'}`}>
                                    {trendUp ? <ArrowUpRight className="w-3 h-3" /> : <ArrowDownRight className="w-3 h-3" />}
                                    {trend}
                                </span>
                            )}
                        </div>
                    </div>
                    <div className={`flex items-center justify-center w-12 h-12 rounded-xl bg-gradient-to-br ${gradient} shadow-lg`}>
                        <Icon className="w-6 h-6 text-white" />
                    </div>
                </div>
                {alert && <div className="absolute top-2 right-2"><span className="w-2 h-2 bg-red-500 rounded-full block pulse-ring" /></div>}
            </CardContent>
        </Card>
    );
}
