'use client';

import Link from 'next/link';
import { ShoppingCart, Menu, X, Package, LogOut, User, ChevronDown } from 'lucide-react';
import { useState, useRef } from 'react';
import useCartStore from '@/lib/store';
import { motion, AnimatePresence } from 'framer-motion';
import { useSession, signOut } from 'next-auth/react';

export default function Navbar() {
    const [isOpen, setIsOpen] = useState(false);
    const [accountOpen, setAccountOpen] = useState(false);
    const cart = useCartStore((state) => state.cart);
    const { data: session } = useSession();
    const timeoutRef = useRef(null);

    const cartItemsCount = cart.reduce((acc, item) => acc + item.quantity, 0);

    const handleMouseEnter = () => {
        if (timeoutRef.current) clearTimeout(timeoutRef.current);
        setAccountOpen(true);
    };
    const handleMouseLeave = () => {
        timeoutRef.current = setTimeout(() => setAccountOpen(false), 120);
    };

    return (
        <nav className="fixed w-full z-50 bg-white/90 backdrop-blur-md border-b border-gray-100">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex justify-between items-center h-20">

                    {/* Mobile Hamburger */}
                    <div className="flex items-center lg:hidden">
                        <button onClick={() => setIsOpen(!isOpen)} className="text-gray-900 hover:text-[#d4af37] transition-colors">
                            <span className="sr-only">Menu</span>
                            {isOpen ? <X size={24} /> : <Menu size={24} />}
                        </button>
                    </div>

                    {/* Logo */}
                    <div className="flex-shrink-0 flex items-center justify-center lg:justify-start">
                        <Link href="/" className="text-2xl font-serif font-bold tracking-widest text-gray-900">
                            FASHION <span className="text-[#d4af37]">FLAIR</span>
                        </Link>
                    </div>

                    {/* Desktop Nav Links */}
                    <div className="hidden lg:flex lg:items-center lg:space-x-8">
                        <Link href="/" className="text-sm font-medium text-gray-900 hover:text-[#d4af37] transition-colors uppercase tracking-widest">Home</Link>
                        <Link href="/category/shirts" className="text-sm font-medium text-gray-900 hover:text-[#d4af37] transition-colors uppercase tracking-widest">Shirts</Link>
                        <Link href="/category/t-shirts" className="text-sm font-medium text-gray-900 hover:text-[#d4af37] transition-colors uppercase tracking-widest">T-Shirts</Link>
                        <Link href="/category/pants" className="text-sm font-medium text-gray-900 hover:text-[#d4af37] transition-colors uppercase tracking-widest">Pants</Link>
                        <Link href="/category/tracks" className="text-sm font-medium text-gray-900 hover:text-[#d4af37] transition-colors uppercase tracking-widest">Tracks</Link>

                        {/* Account Nav Item */}
                        <div
                            className="relative"
                            onMouseEnter={handleMouseEnter}
                            onMouseLeave={handleMouseLeave}
                        >
                            {session ? (
                                /* Logged In */
                                <button className="flex items-center gap-2 text-sm font-medium text-gray-900 hover:text-[#d4af37] transition-colors uppercase tracking-widest py-2">
                                    {session.user?.image ? (
                                        <img src={session.user.image} alt="avatar" className="w-6 h-6 rounded-full border border-gray-200 object-cover" />
                                    ) : (
                                        <User size={16} />
                                    )}
                                    <span>{session.user?.name?.split(' ')[0]}</span>
                                    <ChevronDown size={13} className={`transition-transform duration-200 ${accountOpen ? 'rotate-180' : ''}`} />
                                </button>
                            ) : (
                                /* Logged Out */
                                <Link href="/login" className="flex items-center gap-1.5 text-sm font-medium text-gray-900 hover:text-[#d4af37] transition-colors uppercase tracking-widest py-2">
                                    <User size={15} />Account
                                </Link>
                            )}

                            {/* Dropdown (only when signed in) */}
                            <AnimatePresence>
                                {session && accountOpen && (
                                    <motion.div
                                        initial={{ opacity: 0, y: 8 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        exit={{ opacity: 0, y: 8 }}
                                        transition={{ duration: 0.15 }}
                                        onMouseEnter={handleMouseEnter}
                                        onMouseLeave={handleMouseLeave}
                                        className="absolute right-0 top-full mt-1 w-64 bg-white shadow-xl border border-gray-100 rounded-sm z-50 overflow-hidden"
                                    >
                                        {/* User Info */}
                                        <div className="px-5 py-4 bg-gray-50 border-b border-gray-100 flex items-center gap-3">
                                            {session.user?.image ? (
                                                <img src={session.user.image} alt="avatar" className="w-10 h-10 rounded-full border border-gray-200 object-cover flex-shrink-0" />
                                            ) : (
                                                <div className="w-10 h-10 rounded-full bg-gray-200 flex items-center justify-center border border-gray-200">
                                                    <User size={18} />
                                                </div>
                                            )}
                                            <div className="min-w-0">
                                                <p className="text-sm font-bold text-gray-900 truncate">{session.user?.name}</p>
                                                <p className="text-xs text-gray-500 truncate mt-0.5">{session.user?.email}</p>
                                            </div>
                                        </div>

                                        {/* Links */}
                                        <div className="py-1">
                                            <Link
                                                href="/account/orders"
                                                onClick={() => setAccountOpen(false)}
                                                className="flex items-center gap-3 px-5 py-3 text-sm text-gray-700 hover:bg-gray-50 hover:text-[#d4af37] transition-colors"
                                            >
                                                <Package size={15} className="text-gray-400" />
                                                My Orders
                                            </Link>
                                        </div>

                                        {/* Sign Out */}
                                        <div className="border-t border-gray-100 py-1">
                                            <button
                                                onClick={() => {
                                                    setAccountOpen(false);
                                                    signOut({ callbackUrl: '/' });
                                                }}
                                                className="w-full flex items-center gap-3 px-5 py-3 text-sm text-red-600 hover:bg-red-50 transition-colors"
                                            >
                                                <LogOut size={15} />
                                                Sign Out
                                            </button>
                                        </div>
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </div>
                    </div>

                    {/* Cart Icon */}
                    <div className="flex items-center">
                        <Link href="/cart" className="text-gray-900 hover:text-[#d4af37] transition-colors relative">
                            <ShoppingCart size={20} />
                            {cartItemsCount > 0 && (
                                <span className="absolute -top-2 -right-2 bg-[#d4af37] text-white text-[10px] font-bold h-4 w-4 rounded-full flex items-center justify-center">
                                    {cartItemsCount}
                                </span>
                            )}
                        </Link>
                    </div>
                </div>
            </div>

            {/* Mobile Nav Drawer */}
            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        className="lg:hidden bg-white border-t border-gray-100"
                    >
                        <div className="px-4 pt-2 pb-6 space-y-1">
                            <Link href="/" onClick={() => setIsOpen(false)} className="block px-3 py-2 text-base font-medium text-gray-900 hover:text-[#d4af37] uppercase tracking-wider">Home</Link>
                            <Link href="/category/shirts" onClick={() => setIsOpen(false)} className="block px-3 py-2 text-base font-medium text-gray-900 hover:text-[#d4af37] uppercase tracking-wider">Shirts</Link>
                            <Link href="/category/t-shirts" onClick={() => setIsOpen(false)} className="block px-3 py-2 text-base font-medium text-gray-900 hover:text-[#d4af37] uppercase tracking-wider">T-Shirts</Link>
                            <Link href="/category/pants" onClick={() => setIsOpen(false)} className="block px-3 py-2 text-base font-medium text-gray-900 hover:text-[#d4af37] uppercase tracking-wider">Pants</Link>
                            <Link href="/category/tracks" onClick={() => setIsOpen(false)} className="block px-3 py-2 text-base font-medium text-gray-900 hover:text-[#d4af37] uppercase tracking-wider">Tracks</Link>

                            {/* Mobile Account */}
                            <div className="pt-4 border-t border-gray-100 mt-2">
                                {session ? (
                                    <>
                                        <div className="px-3 py-3 flex items-center gap-3">
                                            {session.user?.image ? (
                                                <img src={session.user.image} alt="avatar" className="w-10 h-10 rounded-full border border-gray-200 object-cover" />
                                            ) : (
                                                <div className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center"><User size={20} /></div>
                                            )}
                                            <div>
                                                <p className="text-sm font-semibold text-gray-900">{session.user?.name}</p>
                                                <p className="text-xs text-gray-500">{session.user?.email}</p>
                                            </div>
                                        </div>
                                        <Link href="/account/orders" onClick={() => setIsOpen(false)} className="flex items-center gap-2 px-3 py-2 text-sm text-gray-700 hover:text-[#d4af37]">
                                            <Package size={16} /> My Orders
                                        </Link>
                                        <button onClick={() => signOut({ callbackUrl: '/' })} className="flex items-center gap-2 px-3 py-2 text-sm text-red-600 hover:text-red-800 w-full">
                                            <LogOut size={16} /> Sign Out
                                        </button>
                                    </>
                                ) : (
                                    <Link href="/login" onClick={() => setIsOpen(false)} className="flex items-center gap-2 px-3 py-2 text-sm font-medium text-gray-900 hover:text-[#d4af37] uppercase tracking-wider">
                                        <User size={16} /> Account / Login
                                    </Link>
                                )}
                            </div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </nav>
    );
}
