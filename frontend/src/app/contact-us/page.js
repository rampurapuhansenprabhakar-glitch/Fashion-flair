'use client';

import { Mail, Phone, MapPin } from 'lucide-react';

export default function ContactUs() {
    return (
        <div className="min-h-screen bg-white pt-32 pb-20">
            <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
                <h1 className="text-4xl font-serif font-bold text-gray-900 mb-8 tracking-tight">Contact Us</h1>

                <p className="text-gray-600 mb-12">Have a question or need assistance? Our customer support team is here to help you. Reach out to us through any of the following channels.</p>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-16">
                    <div className="bg-gray-50 p-8 flex flex-col items-center text-center border border-gray-100 rounded-sm">
                        <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center border border-gray-100 mb-4 shadow-sm">
                            <Mail size={24} className="text-[#d4af37]" />
                        </div>
                        <h3 className="font-bold text-gray-900 uppercase tracking-widest text-xs mb-2">Email</h3>
                        <p className="text-gray-600 text-sm">support@fashionflair.com</p>
                    </div>

                    <div className="bg-gray-50 p-8 flex flex-col items-center text-center border border-gray-100 rounded-sm">
                        <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center border border-gray-100 mb-4 shadow-sm">
                            <Phone size={24} className="text-[#d4af37]" />
                        </div>
                        <h3 className="font-bold text-gray-900 uppercase tracking-widest text-xs mb-2">Phone</h3>
                        <p className="text-gray-600 text-sm">+91 999 888 7777</p>
                    </div>

                    <div className="bg-gray-50 p-8 flex flex-col items-center text-center border border-gray-100 rounded-sm">
                        <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center border border-gray-100 mb-4 shadow-sm">
                            <MapPin size={24} className="text-[#d4af37]" />
                        </div>
                        <h3 className="font-bold text-gray-900 uppercase tracking-widest text-xs mb-2">Office</h3>
                        <p className="text-gray-600 text-sm">Fashion Flair HQ, 5th Main Road, Hebbal, Bangalore, India</p>
                    </div>
                </div>

                <div className="bg-gray-50 p-8 md:p-12 border border-gray-100 rounded-sm shadow-sm">
                    <h2 className="text-2xl font-serif font-bold text-gray-900 mb-8">Send us a message</h2>
                    <form className="space-y-6">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div>
                                <label className="block text-xs font-bold text-gray-500 uppercase tracking-widest mb-2">Full Name</label>
                                <input type="text" className="w-full bg-white border border-gray-200 px-4 py-3 text-sm focus:outline-none focus:border-[#d4af37] transition-colors" placeholder="John Doe" />
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-gray-500 uppercase tracking-widest mb-2">Email Address</label>
                                <input type="email" className="w-full bg-white border border-gray-200 px-4 py-3 text-sm focus:outline-none focus:border-[#d4af37] transition-colors" placeholder="john@example.com" />
                            </div>
                        </div>
                        <div>
                            <label className="block text-xs font-bold text-gray-500 uppercase tracking-widest mb-2">Message</label>
                            <textarea rows="5" className="w-full bg-white border border-gray-200 px-4 py-3 text-sm focus:outline-none focus:border-[#d4af37] transition-colors" placeholder="How can we help you?"></textarea>
                        </div>
                        <button type="submit" className="bg-black text-white px-10 py-4 text-xs font-bold uppercase tracking-widest hover:bg-[#d4af37] transition-all shadow-lg active:scale-95">Send Message</button>
                    </form>
                </div>
            </div>
        </div>
    );
}
