'use client';

import { useState, useEffect } from 'react';
import axios from 'axios';
import { Package, ShoppingCart, DollarSign, TrendingUp } from 'lucide-react';
import Link from 'next/link';

export default function AdminDashboardPage() {
    const [stats, setStats] = useState({
        totalRevenue: 0,
        totalOrders: 0,
        totalProducts: 0,
        recentOrders: []
    });
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        fetchDashboardData();
    }, []);

    const fetchDashboardData = async () => {
        try {
            const adminInfo = JSON.parse(localStorage.getItem('adminInfo'));
            const config = {
                headers: { Authorization: `Bearer ${adminInfo?.token}` }
            };

            // Fetch both orders and products
            const [ordersRes, productsRes] = await Promise.all([
                axios.get(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5001'}/api/orders`, config),
                // Using the public products route since there's no private admin list route needed for now
                axios.get(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5001'}/api/products`)
            ]);

            const orders = ordersRes.data;
            const products = productsRes.data.products ? productsRes.data.products : productsRes.data;

            const totalRevenue = orders.reduce((acc, order) => acc + order.totalAmount, 0);

            setStats({
                totalRevenue,
                totalOrders: orders.length,
                totalProducts: products.length,
                recentOrders: orders.slice(0, 5) // Top 5 recent (assuming backend sorts by -createdAt)
            });

        } catch (error) {
            console.error('Error fetching dashboard data:', error);
        } finally {
            setIsLoading(false);
        }
    };

    if (isLoading) return <div className="py-12">Loading dashboard...</div>;

    return (
        <div>
            <div className="mb-8">
                <h1 className="text-2xl font-serif font-bold text-gray-900 tracking-tight">Dashboard Overview</h1>
                <p className="text-gray-500 text-sm mt-1 font-light">Welcome to the Fashion Flair admin panel</p>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
                <div className="bg-white p-6 shadow-sm border border-gray-100 flex items-center">
                    <div className="p-4 bg-green-50 text-green-600 rounded-full mr-6">
                        <DollarSign size={28} />
                    </div>
                    <div>
                        <p className="text-sm text-gray-500 font-medium uppercase tracking-wider mb-1">Total Revenue</p>
                        <h3 className="text-2xl font-bold text-gray-900">₹{stats.totalRevenue.toLocaleString('en-IN')}</h3>
                    </div>
                </div>

                <div className="bg-white p-6 shadow-sm border border-gray-100 flex items-center">
                    <div className="p-4 bg-blue-50 text-blue-600 rounded-full mr-6">
                        <ShoppingCart size={28} />
                    </div>
                    <div>
                        <p className="text-sm text-gray-500 font-medium uppercase tracking-wider mb-1">Total Orders</p>
                        <h3 className="text-2xl font-bold text-gray-900">{stats.totalOrders}</h3>
                    </div>
                </div>

                <div className="bg-white p-6 shadow-sm border border-gray-100 flex items-center">
                    <div className="p-4 bg-purple-50 text-purple-600 rounded-full mr-6">
                        <Package size={28} />
                    </div>
                    <div>
                        <p className="text-sm text-gray-500 font-medium uppercase tracking-wider mb-1">Total Products</p>
                        <h3 className="text-2xl font-bold text-gray-900">{stats.totalProducts}</h3>
                    </div>
                </div>
            </div>

            {/* Recent Orders Table */}
            <div>
                <div className="flex justify-between items-center mb-6">
                    <h2 className="text-xl font-serif font-bold text-gray-900">Recent Orders</h2>
                    <Link href="/admin-dashboard/orders" className="text-sm font-medium text-gold-600 hover:text-gold-700 transition-colors">
                        View all orders &rarr;
                    </Link>
                </div>

                <div className="bg-white border border-gray-200 overflow-hidden shadow-sm">
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-gray-200">
                            <thead className="bg-gray-50">
                                <tr>
                                    <th scope="col" className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Order ID</th>
                                    <th scope="col" className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Customer</th>
                                    <th scope="col" className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Amount</th>
                                    <th scope="col" className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Status</th>
                                </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-gray-200">
                                {stats.recentOrders.length === 0 ? (
                                    <tr>
                                        <td colSpan="4" className="px-6 py-8 text-center text-sm text-gray-500">
                                            No recent orders found
                                        </td>
                                    </tr>
                                ) : (
                                    stats.recentOrders.map((order) => (
                                        <tr key={order._id} className="hover:bg-gray-50 transition-colors">
                                            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{order.orderId}</td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="text-sm font-medium text-gray-900">{order.customerName}</div>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">₹{order.totalAmount.toLocaleString('en-IN')}</td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${order.orderStatus === 'Delivered'
                                                    ? 'bg-green-100 text-green-800'
                                                    : order.orderStatus === 'Shipped'
                                                        ? 'bg-blue-100 text-blue-800'
                                                        : order.orderStatus === 'Packed'
                                                            ? 'bg-purple-100 text-purple-800'
                                                            : 'bg-yellow-100 text-yellow-800'
                                                    }`}>
                                                    {order.orderStatus}
                                                </span>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </div>
    );
}
