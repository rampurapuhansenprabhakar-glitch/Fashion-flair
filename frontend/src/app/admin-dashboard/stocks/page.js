'use client';

import { useState, useEffect } from 'react';
import axios from 'axios';
import { Package, Plus, Store, CheckCircle, ChevronDown, ChevronRight, AlertTriangle } from 'lucide-react';

export default function StocksPage() {
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [expandedProduct, setExpandedProduct] = useState(null);

    // Modal state for Add Stock / Offline Sale
    const [actionModal, setActionModal] = useState({
        isOpen: false,
        type: '', // 'ADD' or 'OFFLINE'
        product: null,
        color: '',
        size: '',
        quantity: 1,
        maxAvailable: 0
    });

    const [isSubmitting, setIsSubmitting] = useState(false);

    useEffect(() => {
        fetchProducts();
    }, []);

    const fetchProducts = async () => {
        try {
            setLoading(true);
            const { data } = await axios.get(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000'}/api/products`);
            setProducts(data);
        } catch (error) {
            console.error('Failed to fetch products:', error);
        } finally {
            setLoading(false);
        }
    };

    const toggleProduct = (productId) => {
        setExpandedProduct(expandedProduct === productId ? null : productId);
    };

    const openActionModal = (type, product, color, size, currentSku) => {
        let maxAvailable = 0;
        if (currentSku) {
            maxAvailable = currentSku.inventory.totalAdded - currentSku.inventory.onlineSold - currentSku.inventory.offlineSold;
        }

        setActionModal({
            isOpen: true,
            type,
            product,
            color,
            size,
            quantity: 1,
            maxAvailable: maxAvailable > 0 ? maxAvailable : 0
        });
    };

    const handleActionSubmit = async (e) => {
        e.preventDefault();
        setIsSubmitting(true);

        try {
            const adminInfo = localStorage.getItem('adminInfo');
            const token = adminInfo ? JSON.parse(adminInfo).token : '';
            const config = { headers: { Authorization: `Bearer ${token}` } };

            const endpoint = actionModal.type === 'ADD' ? '/api/stock/add' : '/api/stock/offline-sale';

            await axios.post(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000'}${endpoint}`, {
                productId: actionModal.product._id,
                color: actionModal.color,
                size: actionModal.size,
                quantity: Number(actionModal.quantity)
            }, config);

            // Refetch to see updated ledgers
            await fetchProducts();

            setActionModal(prev => ({ ...prev, isOpen: false }));
        } catch (error) {
            alert(error.response?.data?.message || 'Error executing stock operation');
            console.error(error);
        } finally {
            setIsSubmitting(false);
        }
    };

    if (loading) {
        return <div className="animate-pulse space-y-4">
            <div className="h-8 bg-gray-200 w-1/4 rounded"></div>
            <div className="h-40 bg-gray-200 rounded"></div>
            <div className="h-40 bg-gray-200 rounded"></div>
        </div>;
    }

    return (
        <div className="space-y-8">
            <div className="flex justify-between items-center border-b border-gray-200 pb-5">
                <div>
                    <h1 className="text-3xl font-serif font-bold text-gray-900 tracking-tight">Stock Management</h1>
                    <p className="mt-2 text-sm text-gray-500 font-light">
                        Enterprise SKU tracker. Manage physical variants natively and log offline retail sales.
                    </p>
                </div>
            </div>

            <div className="bg-white shadow border border-gray-100 divide-y divide-gray-100">
                {products.length === 0 ? (
                    <div className="p-8 text-center text-gray-500">No products found.</div>
                ) : (
                    products.map((product) => {
                        // Gather all possible Colors & Sizes
                        const globalColors = product.colors || [];
                        const variantColors = (product.variants || []).map(v => v.color).filter(Boolean);
                        const allColors = [...new Set([...globalColors, ...variantColors])];
                        const allSizes = product.sizes || [];

                        // If product doesn't have arrays, it's malformed for SKU logic
                        if (allColors.length === 0 || allSizes.length === 0) {
                            return null;
                        }

                        const isExpanded = expandedProduct === product._id;

                        // Aggregate totals for the top-level row
                        let globalTotal = 0;
                        let globalOnline = 0;
                        let globalOffline = 0;
                        product.skus?.forEach(s => {
                            globalTotal += s.inventory.totalAdded;
                            globalOnline += s.inventory.onlineSold;
                            globalOffline += s.inventory.offlineSold;
                        });
                        const globalRemaining = globalTotal - globalOnline - globalOffline;

                        return (
                            <div key={product._id} className="transition-colors hover:bg-gray-50/50">
                                {/* Parent Row */}
                                <div
                                    className="p-5 flex items-center justify-between cursor-pointer"
                                    onClick={() => toggleProduct(product._id)}
                                >
                                    <div className="flex items-center space-x-4">
                                        <div className="h-12 w-12 bg-gray-100 rounded flex items-center justify-center shrink-0">
                                            {product.images && product.images[0] ? (
                                                <img src={product.images[0]} alt="" className="h-full w-full object-cover rounded" />
                                            ) : (
                                                <Package className="text-gray-400" size={24} />
                                            )}
                                        </div>
                                        <div>
                                            <h3 className="text-lg font-medium text-gray-900">{product.productName}</h3>
                                            <p className="text-sm text-gray-500">{product.productId} • {product.category}</p>
                                        </div>
                                    </div>

                                    <div className="flex flex-col sm:flex-row items-end sm:items-center space-y-2 sm:space-y-0 sm:space-x-8">
                                        <div className="text-right">
                                            <p className="text-xs text-gray-400 uppercase tracking-wider font-semibold">Remaining</p>
                                            <p className={`text-lg font-bold ${globalRemaining <= 0 ? 'text-red-500' : 'text-gray-900'}`}>{globalRemaining}</p>
                                        </div>
                                        {isExpanded ? <ChevronDown className="text-gray-400" /> : <ChevronRight className="text-gray-400" />}
                                    </div>
                                </div>

                                {/* Expanded SKU Ledger */}
                                {isExpanded && (
                                    <div className="bg-gray-50 border-t border-gray-100 p-5 pl-20">
                                        <div className="overflow-x-auto">
                                            <table className="min-w-full text-sm">
                                                <thead>
                                                    <tr className="border-b border-gray-200">
                                                        <th className="py-3 text-left font-semibold text-gray-600">Variant (Color / Size)</th>
                                                        <th className="py-3 text-center font-semibold text-gray-600">Total Added</th>
                                                        <th className="py-3 text-center font-semibold text-gray-600">Online Sold</th>
                                                        <th className="py-3 text-center font-semibold text-gray-600">Offline Sold</th>
                                                        <th className="py-3 text-center font-semibold text-gray-900">Remaining</th>
                                                        <th className="py-3 text-right font-semibold text-gray-600">Actions</th>
                                                    </tr>
                                                </thead>
                                                <tbody className="divide-y divide-gray-200">
                                                    {allColors.map(color => (
                                                        allSizes.map(size => {
                                                            const sku = product.skus?.find(s => s.color === color && s.size === size);
                                                            const total = sku?.inventory.totalAdded || 0;
                                                            const online = sku?.inventory.onlineSold || 0;
                                                            const offline = sku?.inventory.offlineSold || 0;
                                                            const remaining = Math.max(0, total - online - offline);

                                                            return (
                                                                <tr key={`${color}-${size}`} className="hover:bg-white transition-colors">
                                                                    <td className="py-3 font-medium text-gray-800">
                                                                        {color} • {size}
                                                                        {remaining <= 0 && <span className="ml-2 inline-flex items-center px-1.5 py-0.5 rounded text-xs font-medium bg-red-100 text-red-800 border border-red-200">Empty</span>}
                                                                    </td>
                                                                    <td className="py-3 text-center text-gray-500">{total}</td>
                                                                    <td className="py-3 text-center text-blue-600">{online}</td>
                                                                    <td className="py-3 text-center text-orange-600">{offline}</td>
                                                                    <td className={`py-3 text-center font-bold ${remaining <= 0 ? 'text-red-500' : 'text-gray-900'}`}>{remaining}</td>
                                                                    <td className="py-3 text-right space-x-2">
                                                                        <button
                                                                            onClick={() => openActionModal('ADD', product, color, size, sku)}
                                                                            className="inline-flex items-center px-2 py-1 border border-transparent text-xs font-medium rounded text-indigo-700 bg-indigo-100 hover:bg-indigo-200 outline-none"
                                                                        >
                                                                            <Plus size={14} className="mr-1" /> Add
                                                                        </button>
                                                                        <button
                                                                            onClick={() => openActionModal('OFFLINE', product, color, size, sku)}
                                                                            disabled={remaining <= 0}
                                                                            className={`inline-flex items-center px-2 py-1 border border-transparent text-xs font-medium rounded outline-none ${remaining <= 0 ? 'bg-gray-100 text-gray-400 cursor-not-allowed' : 'text-orange-700 bg-orange-100 hover:bg-orange-200'}`}
                                                                        >
                                                                            <Store size={14} className="mr-1" /> Retail Sale
                                                                        </button>
                                                                    </td>
                                                                </tr>
                                                            )
                                                        })
                                                    ))}
                                                </tbody>
                                            </table>
                                        </div>
                                    </div>
                                )}
                            </div>
                        );
                    })
                )}
            </div>

            {/* Action Dialog Modal */}
            {actionModal.isOpen && (
                <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
                    <div className="bg-white rounded-md shadow-xl w-full max-w-md overflow-hidden">
                        <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center bg-gray-50">
                            <h3 className="text-lg font-semibold text-gray-900 font-serif">
                                {actionModal.type === 'ADD' ? 'Add Inventory' : 'Record Offline Retail Sale'}
                            </h3>
                            <button onClick={() => setActionModal(prev => ({ ...prev, isOpen: false }))} className="text-gray-400 hover:text-gray-500 font-bold text-xl">&times;</button>
                        </div>

                        <form onSubmit={handleActionSubmit} className="p-6">
                            <div className="mb-6 bg-blue-50/50 p-4 border border-blue-100 rounded flex items-start space-x-3">
                                {actionModal.type === 'ADD' ? <Package className="text-blue-500 shrink-0 mt-0.5" size={18} /> : <Store className="text-blue-500 shrink-0 mt-0.5" size={18} />}
                                <div>
                                    <p className="text-sm font-medium text-gray-900">{actionModal.product.productName}</p>
                                    <p className="text-xs text-gray-500 mt-1">Targeting SKU: <strong className="text-gray-700">{actionModal.color} ({actionModal.size})</strong></p>
                                    {actionModal.type === 'OFFLINE' && (
                                        <p className="text-xs text-orange-600 font-medium mt-1">Currently Available in Store: {actionModal.maxAvailable}</p>
                                    )}
                                </div>
                            </div>

                            <div className="mb-6">
                                <label className="block text-sm font-medium text-gray-700 mb-2">Quantity to {actionModal.type === 'ADD' ? 'Add' : 'Deduct'}</label>
                                <input
                                    type="number"
                                    min="1"
                                    max={actionModal.type === 'OFFLINE' ? actionModal.maxAvailable : undefined}
                                    required
                                    value={actionModal.quantity}
                                    onChange={(e) => setActionModal(prev => ({ ...prev, quantity: e.target.value }))}
                                    className="w-full border-gray-300 border px-4 py-2 focus:ring-1 focus:ring-gold-500 focus:border-gold-500 outline-none"
                                />
                            </div>

                            <div className="flex justify-end space-x-3">
                                <button
                                    type="button"
                                    disabled={isSubmitting}
                                    onClick={() => setActionModal(prev => ({ ...prev, isOpen: false }))}
                                    className="px-4 py-2 border border-gray-300 text-gray-700 font-medium text-sm hover:bg-gray-50"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={isSubmitting || (actionModal.type === 'OFFLINE' && actionModal.maxAvailable === 0)}
                                    className="px-6 py-2 bg-black text-white font-bold text-sm uppercase tracking-wider hover:bg-gold-600 transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed"
                                >
                                    {isSubmitting ? 'Processing...' : 'Confirm'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
