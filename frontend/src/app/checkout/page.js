'use client';

import { useState, useEffect } from 'react';
import useCartStore from '@/lib/store';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import axios from 'axios';
import { ShieldCheck, LogIn, CheckCircle } from 'lucide-react';
import { useSession, signIn } from 'next-auth/react';

export default function CheckoutPage() {
    const router = useRouter();
    const { cart, clearCart } = useCartStore();
    const { data: session } = useSession();

    const [formData, setFormData] = useState({
        fullName: session?.user?.name || '',
        email: session?.user?.email || '',
        phone: '',
        address: '',
        city: '',
        state: '',
        pincode: '',
        paymentMethod: 'Razorpay',
    });

    // Auto-update form if session loads later
    useEffect(() => {
        if (session?.user) {
            setFormData(prev => ({
                ...prev,
                fullName: session.user.name || prev.fullName,
                email: session.user.email || prev.email
            }));
        }
    }, [session]);

    const [isProcessing, setIsProcessing] = useState(false);
    const [orderConfirmed, setOrderConfirmed] = useState(false);
    const [razorpayReady, setRazorpayReady] = useState(false);

    const subtotal = cart.reduce((acc, item) => acc + item.product.price * item.quantity, 0);
    const shipping = subtotal > 2000 ? 0 : 150;
    const totalAmount = subtotal + shipping;

    useEffect(() => {
        if (window.Razorpay) {
            Promise.resolve().then(() => setRazorpayReady(true));
            return undefined;
        }

        const script = document.createElement('script');
        script.id = 'razorpay-checkout-script';
        script.src = 'https://checkout.razorpay.com/v1/checkout.js';
        script.async = true;
        script.onload = () => setRazorpayReady(true);
        script.onerror = () => setRazorpayReady(false);
        document.body.appendChild(script);

        return () => {
            script.onload = null;
            script.onerror = null;
            script.remove();
        };
    }, []);

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData((prev) => ({ ...prev, [name]: value }));
    };

    const initPayment = (data) => {
        const options = {
            key: data.key_id,
            amount: data.amount,
            currency: data.currency,
            name: 'Fashion Flair',
            description: 'Order Payment',
            image: 'https://images.unsplash.com/photo-1596755094514-f87e32f85e2c?w=100&q=80',
            order_id: data.id,
            handler: async (response) => {
                try {
                    const verifyUrl = `${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000'}/api/payment/verify`;

                    const verifyPayload = {
                        razorpay_order_id: response.razorpay_order_id,
                        razorpay_payment_id: response.razorpay_payment_id,
                        razorpay_signature: response.razorpay_signature
                    };

                    const { data: verifyData } = await axios.post(verifyUrl, verifyPayload);

                    if (verifyData.message === 'Payment verified successfully') {
                        setOrderConfirmed(true);
                        clearCart();
                        setIsProcessing(false);
                    } else {
                        alert('Payment verification failed. Invalid Signature.');
                        setIsProcessing(false);
                    }
                } catch (error) {
                    console.error('Signature mapping error:', error);
                    alert('Payment verification failed on the server.');
                    setIsProcessing(false);
                }
            },
            theme: {
                color: '#d4af37',
            },
            prefill: {
                name: formData.fullName,
                email: formData.email,
                contact: formData.phone,
            },
            modal: {
                ondismiss: () => setIsProcessing(false),
            },
        };
        const rzp1 = new window.Razorpay(options);
        rzp1.on('payment.failed', function (response) {
            console.error(response.error);
            alert(`Payment Failed: ${response.error.description || 'Unknown error'}`);
            setIsProcessing(false);
        });
        rzp1.open();
    };

    const handlePayment = async () => {
        try {
            if (formData.paymentMethod === 'COD') {
                placeOrderInDb('COD', 'Pending');
            } else {
                if (!razorpayReady || !window.Razorpay) {
                    throw new Error('Secure checkout is still loading. Please try again in a moment.');
                }
                const orderUrl = `${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000'}/api/payment/create-order`;
                const { data } = await axios.post(orderUrl, {
                    customer: formData,
                    items: cart.map((item) => ({
                        product: item.product._id,
                        quantity: item.quantity,
                        size: item.size,
                        color: item.color,
                    })),
                });
                if (!data.key_id || !data.id || !data.amount) {
                    throw new Error('Razorpay is not configured for live payments yet.');
                }
                initPayment(data);
            }
        } catch (error) {
            console.error('Error initiating order:', error);
            setIsProcessing(false);
            alert(error.response?.data?.message || error.message || 'Error initiating payment');
        }
    };

    const placeOrderInDb = async (method, paymentStatus) => {
        try {
            const orderData = {
                orderId: `ORD-${Date.now()}`,
                customerName: formData.fullName,
                email: formData.email,
                phone: formData.phone,
                address: formData.address,
                city: formData.city,
                state: formData.state,
                pincode: formData.pincode,
                products: cart.map(item => ({
                    product: item.product._id,
                    name: item.product.productName,
                    qty: item.quantity,
                    price: item.product.price,
                    image: ((item.product.variants && item.product.variants.length > 0 && item.product.variants[0].images.length > 0) ? item.product.variants[0].images[0] : item.product.images[0]),
                    size: item.size,
                    color: item.color
                })),
                totalAmount,
                paymentMethod: method,
                paymentStatus
            };

            await axios.post(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000'}/api/orders`, orderData);

            setOrderConfirmed(true);
            clearCart();
            setIsProcessing(false);
        } catch (error) {
            console.error(error);
            const errorMessage = error.response?.data?.message || 'Failed to save order.';
            alert(errorMessage);
            setIsProcessing(false);
        }
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        setIsProcessing(true);
        handlePayment();
    };

    if (orderConfirmed) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
                <div className="max-w-md w-full bg-white p-8 sm:p-12 text-center rounded-sm shadow-sm border border-gray-100">
                    <div className="w-20 h-20 mx-auto bg-green-100 text-green-600 rounded-full flex items-center justify-center mb-6">
                        <ShieldCheck size={40} />
                    </div>
                    <h2 className="text-3xl font-serif font-bold text-gray-900 mb-4">Order Confirmed</h2>
                    <p className="text-gray-500 mb-8 font-light leading-relaxed">
                        Thank you for shopping with Fashion Flair. Your order has been successfully placed. We&apos;ll send you a confirmation email shortly.
                    </p>
                    <button
                        onClick={() => router.push('/')}
                        className="w-full bg-black text-white px-8 py-4 text-sm font-bold uppercase tracking-widest hover:bg-gold-600 transition-colors"
                    >
                        Return to Home
                    </button>
                </div>
            </div>
        );
    }

    if (cart.length === 0 && !orderConfirmed) {
        return (
            <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50">
                <h2 className="text-2xl font-serif text-gray-900 mb-4">Your cart is empty</h2>
                <button onClick={() => router.push('/')} className="bg-black text-white px-8 py-3 text-sm font-bold uppercase tracking-widest hover:bg-gold-600 transition-colors">
                    Go Shopping
                </button>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50 py-12 lg:py-20">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="lg:grid lg:grid-cols-12 lg:gap-16">

                    {/* Checkout Form */}
                    <div className="lg:col-span-7 mb-12 lg:mb-0">
                        <h1 className="text-3xl font-serif font-bold text-gray-900 mb-8">Checkout</h1>

                        <form onSubmit={handleSubmit} className="bg-white p-6 md:p-8 shadow-sm border border-gray-100 divide-y divide-gray-100">

                            {/* Express Auth Block */}
                            {!session ? (
                                <div className="pb-8">
                                    <h3 className="text-lg font-medium text-gray-900 mb-4 uppercase tracking-wider">Express Checkout</h3>
                                    <p className="text-sm text-gray-500 mb-6">Log in to automatically fill in your details and track your orders easily.</p>
                                    <button
                                        type="button"
                                        onClick={() => signIn('google')}
                                        className="w-full flex items-center justify-center border border-gray-300 bg-white text-gray-700 hover:bg-gray-50 px-6 py-4 font-medium transition-colors mb-4"
                                    >
                                        <svg className="w-5 h-5 mr-3" viewBox="0 0 24 24">
                                            <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.58c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
                                            <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
                                            <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" />
                                            <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
                                            <path d="M1 1h22v22H1z" fill="none" />
                                        </svg>
                                        Continue with Google
                                    </button>

                                    <div className="relative py-4">
                                        <div className="absolute inset-0 flex items-center">
                                            <div className="w-full border-t border-gray-200"></div>
                                        </div>
                                        <div className="relative flex justify-center text-sm">
                                            <span className="px-4 bg-white text-gray-500 font-light">OR CHECKOUT AS GUEST</span>
                                        </div>
                                    </div>
                                </div>
                            ) : (
                                <div className="pb-8">
                                    <div className="bg-gray-50 border border-gray-200 p-4 flex items-center justify-between">
                                        <div className="flex items-center space-x-4">
                                            {session.user?.image ? (
                                                <img src={session.user.image} alt="Profile" className="w-12 h-12 rounded-full border border-gray-200" />
                                            ) : (
                                                <div className="w-12 h-12 rounded-full bg-white flex items-center justify-center border border-gray-200">
                                                    <CheckCircle className="text-green-500" size={20} />
                                                </div>
                                            )}
                                            <div>
                                                <p className="text-sm font-medium text-gray-900">Signed in as {session.user?.name}</p>
                                                <p className="text-xs text-gray-500">{session.user?.email}</p>
                                            </div>
                                        </div>
                                        <CheckCircle className="text-green-500 hidden sm:block" size={24} />
                                    </div>
                                </div>
                            )}

                            {/* Delivery Details */}
                            <div className={`${session ? 'pb-8' : 'py-8'}`}>
                                <h3 className="text-lg font-medium text-gray-900 mb-6 uppercase tracking-wider">Delivery Information</h3>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-2">Full Name</label>
                                        <input
                                            type="text"
                                            name="fullName"
                                            required
                                            value={formData.fullName}
                                            onChange={handleInputChange}
                                            readOnly={!!session}
                                            className={`w-full border-gray-300 border px-4 py-3 focus:ring-1 focus:ring-gold-500 outline-none transition-all ${session ? 'bg-gray-50 text-gray-500 cursor-not-allowed border-transparent' : 'focus:border-gold-500 bg-white text-gray-900'}`}
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-2">Email Address</label>
                                        <input
                                            type="email"
                                            name="email"
                                            required
                                            value={formData.email}
                                            onChange={handleInputChange}
                                            readOnly={!!session}
                                            className={`w-full border-gray-300 border px-4 py-3 focus:ring-1 focus:ring-gold-500 outline-none transition-all ${session ? 'bg-gray-50 text-gray-500 cursor-not-allowed border-transparent' : 'focus:border-gold-500 bg-white text-gray-900'}`}
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-2">Phone Number</label>
                                        <input type="tel" name="phone" required value={formData.phone} onChange={handleInputChange} className="w-full border-gray-300 border px-4 py-3 focus:ring-1 focus:ring-gold-500 focus:border-gold-500 outline-none transition-all" />
                                    </div>
                                    <div className="md:col-span-2">
                                        <label className="block text-sm font-medium text-gray-700 mb-2">Full Address</label>
                                        <textarea name="address" rows="3" required value={formData.address} onChange={handleInputChange} className="w-full border-gray-300 border px-4 py-3 focus:ring-1 focus:ring-gold-500 focus:border-gold-500 outline-none transition-all"></textarea>
                                    </div>
                                    <div className="md:col-span-2 grid grid-cols-1 md:grid-cols-3 gap-6">
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-2">City</label>
                                            <input type="text" name="city" required value={formData.city} onChange={handleInputChange} className="w-full border-gray-300 border px-4 py-3 focus:ring-1 focus:ring-gold-500 focus:border-gold-500 outline-none transition-all" />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-2">State</label>
                                            <input type="text" name="state" required value={formData.state} onChange={handleInputChange} className="w-full border-gray-300 border px-4 py-3 focus:ring-1 focus:ring-gold-500 focus:border-gold-500 outline-none transition-all" />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-2">Pincode</label>
                                            <input type="text" name="pincode" required value={formData.pincode} onChange={handleInputChange} className="w-full border-gray-300 border px-4 py-3 focus:ring-1 focus:ring-gold-500 focus:border-gold-500 outline-none transition-all" />
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Payment Method */}
                            <div className="pt-8 pb-4">
                                <h3 className="text-lg font-medium text-gray-900 mb-6 uppercase tracking-wider">Payment Method</h3>
                                <div className="space-y-4">
                                    <label className="flex items-center p-4 border border-gray-200 cursor-pointer hover:bg-gray-50 transition-colors group">
                                        <div className="relative flex items-center h-5">
                                            <input
                                                type="radio"
                                                name="paymentMethod"
                                                value="Razorpay"
                                                checked={formData.paymentMethod === 'Razorpay'}
                                                onChange={handleInputChange}
                                                className="w-4 h-4 text-gold-600 border-gray-300 focus:ring-gold-600"
                                            />
                                        </div>
                                        <div className="ml-4 text-sm leading-6">
                                            <span className="font-medium text-gray-900">Pay Online (Razorpay)</span>
                                            <p className="text-gray-500 font-light">Secure payment via Credit/Debit Cards, UPI, Netbanking.</p>
                                        </div>
                                    </label>

                                    <label className="flex items-center p-4 border border-gray-200 cursor-pointer hover:bg-gray-50 transition-colors group">
                                        <div className="relative flex items-center h-5">
                                            <input
                                                type="radio"
                                                name="paymentMethod"
                                                value="COD"
                                                checked={formData.paymentMethod === 'COD'}
                                                onChange={handleInputChange}
                                                className="w-4 h-4 text-gold-600 border-gray-300 focus:ring-gold-600"
                                            />
                                        </div>
                                        <div className="ml-4 text-sm leading-6">
                                            <span className="font-medium text-gray-900">Cash on Delivery (COD)</span>
                                            <p className="text-gray-500 font-light">Pay when you receive your order.</p>
                                        </div>
                                    </label>
                                </div>
                            </div>

                            <div className="pt-8">
                                <button
                                    type="submit"
                                    disabled={isProcessing}
                                    className={`w-full h-14 flex items-center justify-center text-sm font-bold uppercase tracking-widest transition-all duration-300 ${isProcessing ? 'bg-gray-400 text-white cursor-not-allowed' : 'bg-black text-white hover:bg-gold-600'}`}
                                >
                                    {isProcessing ? 'Processing...' : 'Place Order'}
                                </button>
                            </div>

                        </form>
                    </div>

                    {/* Order Summary Sidebar */}
                    <div className="lg:col-span-5 bg-white p-6 shadow-sm border border-gray-100 lg:sticky lg:top-24 max-h-[calc(100vh-120px)] overflow-y-auto">
                        <h3 className="text-lg font-serif font-bold text-gray-900 mb-6 border-b border-gray-100 pb-4">Order Summary</h3>

                        <div className="divide-y divide-gray-100 mb-6">
                            {cart.map((item) => (
                                <div key={`${item.product._id}-${item.size}-${item.color}`} className="py-4 flex gap-4">
                                    <div className="flex-shrink-0 bg-gray-100 border border-gray-100 p-1 rounded-sm w-16 h-20 relative overflow-hidden">
                                        <Image src={((item.product.variants && item.product.variants.length > 0 && item.product.variants[0].images.length > 0) ? item.product.variants[0].images[0] : item.product.images[0])} alt={item.product.productName} fill className="object-cover" />
                                    </div>
                                    <div className="flex-1">
                                        <h4 className="text-sm font-medium text-gray-900 line-clamp-2 leading-snug">{item.product.productName}</h4>
                                        <p className="text-xs text-gray-500 mt-1">Size: {item.size} | Color: {item.color}</p>
                                        <div className="flex justify-between items-center mt-2">
                                            <span className="text-xs text-gray-500">Qty: {item.quantity}</span>
                                            <span className="text-sm font-medium text-gray-900">₹{(item.product.price * item.quantity).toLocaleString('en-IN')}</span>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>

                        <div className="space-y-4 pt-4 border-t border-gray-100 text-sm font-light">
                            <div className="flex justify-between text-gray-600">
                                <span>Subtotal</span>
                                <span className="text-gray-900 font-medium">₹{subtotal.toLocaleString('en-IN')}</span>
                            </div>
                            <div className="flex justify-between text-gray-600">
                                <span>Shipping</span>
                                <span className="text-gray-900 font-medium">{shipping === 0 ? 'Free' : `₹${shipping}`}</span>
                            </div>

                            <div className="pt-4 border-t border-gray-100 flex justify-between items-center text-lg font-medium text-gray-900">
                                <span>Total</span>
                                <span>₹{totalAmount.toLocaleString('en-IN')}</span>
                            </div>
                        </div>
                    </div>

                </div>
            </div>
        </div>
    );
}
