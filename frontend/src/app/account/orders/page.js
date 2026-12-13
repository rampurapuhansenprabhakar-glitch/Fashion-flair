'use client';

import { useSession, signOut } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ShoppingBag, LogOut, Package, ArrowLeft, ChevronDown, ChevronUp } from 'lucide-react';
import axios from 'axios';

const API = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5001';

function StatusBadge({ status }) {
    const colors = {
        Pending: 'bg-yellow-50 text-yellow-700 border-yellow-200',
        Packed: 'bg-blue-50 text-blue-700 border-blue-200',
        Shipped: 'bg-purple-50 text-purple-700 border-purple-200',
        Delivered: 'bg-green-50 text-green-700 border-green-200',
    };
    return (
        <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium border ${colors[status] || 'bg-gray-50 text-gray-600 border-gray-200'}`}>
            {status}
        </span>
    );
}

function OrderCard({ order }) {
    const [expanded, setExpanded] = useState(false);
    const date = new Date(order.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' });

    return (
        <div className="bg-white border border-gray-100 rounded-sm shadow-sm overflow-hidden">
            <div className="flex items-center justify-between px-6 py-4 cursor-pointer hover:bg-gray-50 transition-colors" onClick={() => setExpanded(!expanded)}>
                <div className="flex items-center gap-4">
                    <div className="w-10 h-10 bg-gray-50 rounded-full flex items-center justify-center border border-gray-100">
                        <Package size={18} className="text-gray-500" />
                    </div>
                    <div>
                        <p className="text-sm font-semibold text-gray-900">{order.orderId}</p>
                        <p className="text-xs text-gray-500 mt-0.5">{date}</p>
                    </div>
                </div>
                <div className="flex items-center gap-4">
                    <StatusBadge status={order.status || 'Pending'} />
                    <p className="text-sm font-semibold text-gray-900 hidden sm:block">₹{order.totalAmount?.toLocaleString('en-IN')}</p>
                    {expanded ? <ChevronUp size={16} className="text-gray-400" /> : <ChevronDown size={16} className="text-gray-400" />}
                </div>
            </div>

            {expanded && (
                <div className="border-t border-gray-100 px-6 py-4 bg-gray-50">
                    <div className="flex flex-col sm:flex-row justify-between gap-4 mb-4 text-sm text-gray-500">
                        <div>
                            <span className="font-medium text-gray-700">Deliver to:</span> {order.address}, {order.city}, {order.state} — {order.pincode}
                        </div>
                        <div>
                            <span className="font-medium text-gray-700">Payment:</span> {order.paymentMethod}{' '}
                            <span className={order.paymentStatus === 'Paid' ? 'text-green-600' : 'text-yellow-600'}>({order.paymentStatus})</span>
                        </div>
                    </div>
                    <div className="space-y-3">
                        {order.products?.map((item, i) => (
                            <div key={i} className="flex items-center gap-4 bg-white border border-gray-100 p-3 rounded-sm">
                                {item.image && (
                                    <img src={item.image.startsWith('http') ? item.image : `${API}/${item.image}`} alt={item.name} className="w-14 h-16 object-cover rounded-sm bg-gray-100" />
                                )}
                                <div className="flex-1 min-w-0">
                                    <p className="text-sm font-medium text-gray-900 truncate">{item.name}</p>
                                    <p className="text-xs text-gray-500 mt-0.5">
                                        {item.color && `${item.color}`}{item.size && ` · Size ${item.size}`} · Qty {item.qty}
                                    </p>
                                </div>
                                <p className="text-sm font-semibold text-gray-900">₹{item.price?.toLocaleString('en-IN')}</p>
                            </div>
                        ))}
                    </div>
                    <p className="text-right mt-4 text-sm font-bold text-gray-900 border-t border-gray-200 pt-3">
                        Total: ₹{order.totalAmount?.toLocaleString('en-IN')}
                    </p>
                </div>
            )}
        </div>
    );
}

export default function MyOrdersPage() {
    const { data: session, status } = useSession();
    const router = useRouter();
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [loadError, setLoadError] = useState(false);
    const [retryToken, setRetryToken] = useState(0);

    useEffect(() => {
        if (status === 'unauthenticated') {
            router.push('/login');
        }
        if (status === 'authenticated' && session?.user?.email) {
            axios.get(`${API}/api/orders/by-email?email=${encodeURIComponent(session.user.email)}`, { timeout: 70000 })
                .then(res => setOrders(res.data))
                .catch(() => setLoadError(true))
                .finally(() => setLoading(false));
        }
    }, [status, session, router, retryToken]);

    if (status === 'loading' || loading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="flex flex-col items-center gap-4">
                    <div className="w-8 h-8 rounded-full border-2 border-t-[#d4af37] border-gray-200 animate-spin" />
                    <p className="text-gray-400 text-xs uppercase tracking-widest">Waking up your order history...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-[#fdfdfd] pt-28 pb-20">
            <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">

                {/* Header */}
                <div className="flex items-center justify-between mb-8">
                    <div>
                        <Link href="/" className="flex items-center text-gray-400 hover:text-gray-700 transition-colors text-sm mb-2">
                            <ArrowLeft size={14} className="mr-1" /> Back to Store
                        </Link>
                        <h1 className="text-2xl font-serif font-bold text-gray-900">My Orders</h1>
                        <p className="text-sm text-gray-500 mt-1">{session?.user?.email}</p>
                    </div>
                    <button
                        onClick={() => signOut({ callbackUrl: '/' })}
                        className="flex items-center gap-2 text-sm text-red-500 hover:text-red-700 transition-colors px-4 py-2 border border-red-100 hover:border-red-300 rounded-sm"
                    >
                        <LogOut size={14} /> Sign Out
                    </button>
                </div>

                {/* Orders */}
                {loadError ? (
                    <div className="text-center py-20 bg-white border border-gray-100 rounded-sm">
                        <h3 className="text-lg font-medium text-gray-700 mb-2">Orders are temporarily unavailable</h3>
                        <p className="text-gray-500 text-sm">Please try again in a moment.</p>
                        <button onClick={() => { setLoadError(false); setLoading(true); setRetryToken(value => value + 1); }} className="mt-5 bg-black text-white px-6 py-3 text-sm uppercase tracking-widest hover:bg-[#d4af37] transition-colors">Try again</button>
                    </div>
                ) : orders.length === 0 ? (
                    <div className="text-center py-20 bg-white border border-gray-100 rounded-sm">
                        <ShoppingBag size={48} className="mx-auto text-gray-300 mb-4" />
                        <h3 className="text-lg font-medium text-gray-700 mb-2">No orders yet</h3>
                        <p className="text-gray-500 text-sm mb-6">Start shopping and your order history will appear here.</p>
                        <Link href="/" className="inline-block bg-black text-white px-8 py-3 text-sm uppercase tracking-widest hover:bg-[#d4af37] transition-colors">
                            Shop Collection
                        </Link>
                    </div>
                ) : (
                    <div className="space-y-4">
                        {orders.map(order => (
                            <OrderCard key={order._id} order={order} />
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}
