import Link from 'next/link';
import { Instagram, Facebook, Twitter } from 'lucide-react';

export default function Footer() {
    return (
        <footer className="bg-black text-white pt-16 pb-8 border-t border-gray-800">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-12">
                    {/* Brand */}
                    <div className="col-span-1 md:col-span-1">
                        <Link href="/" className="text-2xl font-serif font-bold tracking-widest text-[#d4af37] mb-4 block">
                            FASHION FLAIR
                        </Link>
                        <p className="text-gray-400 text-sm mt-4 leading-relaxed">
                            Elevating men's fashion with premium quality, timeless designs, and contemporary aesthetics.
                        </p>
                    </div>

                    {/* Shop Links */}
                    <div>
                        <h3 className="text-sm font-semibold uppercase tracking-wider mb-6">Shop</h3>
                        <ul className="space-y-4 text-gray-400 text-sm">
                            <li><Link href="/category/shirts" className="hover:text-[#d4af37] transition-colors">Premium Shirts</Link></li>
                            <li><Link href="/category/t-shirts" className="hover:text-[#d4af37] transition-colors">T-Shirts</Link></li>
                            <li><Link href="/category/pants" className="hover:text-[#d4af37] transition-colors">Pants & Trousers</Link></li>
                            <li><Link href="/category/tracks" className="hover:text-[#d4af37] transition-colors">Active Tracks</Link></li>
                        </ul>
                    </div>

                    {/* Customer Service */}
                    <div>
                        <h3 className="text-sm font-semibold uppercase tracking-wider mb-6">Customer Care</h3>
                        <ul className="space-y-4 text-gray-400 text-sm">
                            <li><Link href="/contact" className="hover:text-[#d4af37] transition-colors">Contact Us</Link></li>
                            <li><Link href="/shipping" className="hover:text-[#d4af37] transition-colors">Shipping Options</Link></li>
                            <li><Link href="/returns" className="hover:text-[#d4af37] transition-colors">Returns & Exchanges</Link></li>
                            <li><Link href="/faq" className="hover:text-[#d4af37] transition-colors">FAQ</Link></li>
                        </ul>
                    </div>

                    {/* Social */}
                    <div>
                        <h3 className="text-sm font-semibold uppercase tracking-wider mb-6">Connect With Us</h3>
                        <div className="flex space-x-6">
                            <a href="#" className="text-gray-400 hover:text-[#d4af37] transition-colors">
                                <span className="sr-only">Instagram</span>
                                <Instagram size={20} />
                            </a>
                            <a href="#" className="text-gray-400 hover:text-[#d4af37] transition-colors">
                                <span className="sr-only">Facebook</span>
                                <Facebook size={20} />
                            </a>
                            <a href="#" className="text-gray-400 hover:text-[#d4af37] transition-colors">
                                <span className="sr-only">Twitter</span>
                                <Twitter size={20} />
                            </a>
                        </div>
                    </div>
                </div>

                <div className="mt-16 pt-8 border-t border-gray-800 flex flex-col md:flex-row justify-between items-center">
                    <p className="text-sm text-gray-500">
                        &copy; {new Date().getFullYear()} Fashion Flair. All rights reserved.
                    </p>
                    <div className="mt-4 md:mt-0">
                        <ul className="flex flex-x-6 text-sm text-gray-500">
                            <li><Link href="/privacy-policy" className="hover:text-white transition-colors">Privacy Policy</Link></li>
                            <li><Link href="/terms-conditions" className="hover:text-white transition-colors">Terms of Service</Link></li>
                            <li><Link href="/refund-policy" className="hover:text-white transition-colors">Refund Policy</Link></li>
                            <li><Link href="/contact-us" className="hover:text-white transition-colors">Contact</Link></li>
                        </ul>
                    </div>
                </div>
            </div>
        </footer>
    );
}
