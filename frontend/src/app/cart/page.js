'use client';

import useCartStore from '@/lib/store';
import Link from 'next/link';
import Image from 'next/image';
import { Trash2, ArrowRight } from 'lucide-react';

export default function CartPage() {
    const { cart, removeFromCart } = useCartStore();

    const subtotal = cart.reduce((acc, item) => acc + (item.product.price * item.quantity), 0);
    const shipping = subtotal > 2000 ? 0 : 150;
    const total = subtotal + shipping;

    return (
        <div className="bg-gray-50 min-h-screen py-12 md:py-20">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <h1 className="text-3xl md:text-4xl font-serif font-bold text-gray-900 mb-10 tracking-tight">
                    Your Shopping Cart
                </h1>

                {cart.length === 0 ? (
                    <div className="bg-white p-12 text-center rounded-sm shadow-sm border border-gray-100">
                        <h2 className="text-2xl font-serif text-gray-900 mb-4">Your cart is empty</h2>
                        <p className="text-gray-500 mb-8 font-light">Looks like you haven't made your choice yet.</p>
                        <Link href="/" className="inline-block bg-black text-white px-8 py-3 text-sm font-bold uppercase tracking-widest hover:bg-gold-600 transition-colors">
                            Continue Shopping
                        </Link>
                    </div>
                ) : (
                    <div className="lg:grid lg:grid-cols-12 lg:gap-12 lg:items-start">

                        {/* Cart Items */}
                        <div className="lg:col-span-8 bg-white p-6 shadow-sm border border-gray-100 mb-8 lg:mb-0">
                            <div className="hidden md:grid md:grid-cols-6 border-b border-gray-100 pb-4 text-sm font-medium text-gray-500 uppercase tracking-widest">
                                <div className="col-span-3">Product</div>
                                <div className="col-span-1 text-center">Price</div>
                                <div className="col-span-1 text-center">Qty</div>
                                <div className="col-span-1 text-right">Total</div>
                            </div>

                            <div className="divide-y divide-gray-100">
                                {cart.map((item) => (
                                    <div key={`${item.product._id}-${item.size}-${item.color}`} className="py-6 flex flex-col md:grid md:grid-cols-6 items-center gap-4">
                                        {/* Img + Title */}
                                        <div className="col-span-3 flex w-full md:w-auto items-center gap-4">
                                            <div className="w-24 h-32 flex-shrink-0 bg-gray-100 relative border border-gray-100 overflow-hidden">
                                                <Image src={((item.product.variants && item.product.variants.length > 0 && item.product.variants[0].images.length > 0) ? item.product.variants[0].images[0] : item.product.images[0])} alt={item.product.productName} fill className="object-cover" />
                                            </div>
                                            <div>
                                                <Link href={`/product/${item.product._id}`} className="text-gray-900 font-medium hover:text-gold-600 transition-colors line-clamp-2">
                                                    {item.product.productName}
                                                </Link>
                                                <p className="text-sm text-gray-500 mt-1">Color: {item.color} | Size: {item.size}</p>
                                                <button
                                                    onClick={() => removeFromCart(item.product._id, item.size, item.color)}
                                                    className="text-sm text-red-500 hover:text-red-700 flex items-center mt-2 transition-colors uppercase tracking-wider font-medium"
                                                >
                                                    <Trash2 size={14} className="mr-1" /> Remove
                                                </button>
                                            </div>
                                        </div>

                                        {/* Price */}
                                        <div className="col-span-1 w-full md:w-auto text-left md:text-center text-gray-900 md:block hidden">
                                            ₹{item.product.price.toLocaleString('en-IN')}
                                        </div>

                                        {/* Quantity */}
                                        <div className="col-span-1 w-full md:w-auto flex items-center justify-between md:justify-center">
                                            <span className="md:hidden text-gray-500 text-sm">Quantity:</span>
                                            <span className="text-gray-900 w-10 text-center">{item.quantity}</span>
                                        </div>

                                        {/* Total */}
                                        <div className="col-span-1 w-full md:w-auto flex items-center justify-between md:justify-end">
                                            <span className="md:hidden text-gray-500 text-sm">Total:</span>
                                            <span className="text-gray-900 font-medium">₹{(item.product.price * item.quantity).toLocaleString('en-IN')}</span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Order Summary */}
                        <div className="lg:col-span-4 bg-white p-6 shadow-sm border border-gray-100 sticky top-24">
                            <h2 className="text-lg font-serif font-bold text-gray-900 mb-6 border-b border-gray-100 pb-4">Order Summary</h2>

                            <div className="space-y-4 mb-6 text-sm font-light">
                                <div className="flex justify-between text-gray-600">
                                    <span>Subtotal</span>
                                    <span className="text-gray-900">₹{subtotal.toLocaleString('en-IN')}</span>
                                </div>
                                <div className="flex justify-between text-gray-600">
                                    <span>Shipping Estimate</span>
                                    <span className="text-gray-900">{shipping === 0 ? 'Free' : `₹${shipping}`}</span>
                                </div>
                                {shipping > 0 && (
                                    <p className="text-xs text-gold-600 italic">Free shipping on orders above ₹2000</p>
                                )}
                            </div>

                            <div className="border-t border-gray-100 pt-4 mb-8">
                                <div className="flex justify-between items-center text-lg font-medium text-gray-900">
                                    <span>Total</span>
                                    <span>₹{total.toLocaleString('en-IN')}</span>
                                </div>
                            </div>

                            <Link href="/checkout" className="w-full flex items-center justify-center bg-black text-white px-6 py-4 text-sm font-bold uppercase tracking-widest hover:bg-gold-600 transition-colors group shadow-md hover:shadow-lg">
                                Proceed to Checkout
                                <ArrowRight size={16} className="ml-2 group-hover:translate-x-1 transition-transform" />
                            </Link>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
