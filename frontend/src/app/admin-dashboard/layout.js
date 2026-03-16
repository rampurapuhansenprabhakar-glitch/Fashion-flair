'use client';

import { useEffect, useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import Link from 'next/link';
import { LayoutDashboard, Package, ShoppingCart, LogOut, Layers } from 'lucide-react';

export default function AdminLayout({ children }) {
    const router = useRouter();
    const pathname = usePathname();
    const [isAdmin, setIsAdmin] = useState(false);
    const [adminName, setAdminName] = useState('');

    useEffect(() => {
        const adminInfo = localStorage.getItem('adminInfo');
        if (!adminInfo) {
            router.push('/admin-login');
        } else {
            setIsAdmin(true);
            setAdminName(JSON.parse(adminInfo).username);
        }
    }, [router]);

    const handleLogout = () => {
        localStorage.removeItem('adminInfo');
        router.push('/admin-login');
    };

    if (!isAdmin) return <div className="min-h-screen bg-gray-50 flex items-center justify-center">Authenticating...</div>;

    const navItems = [
        { name: 'Dashboard', path: '/admin-dashboard', icon: LayoutDashboard },
        { name: 'Products', path: '/admin-dashboard/products', icon: Package },
        { name: 'Orders', path: '/admin-dashboard/orders', icon: ShoppingCart },
        { name: 'Stocks', path: '/admin-dashboard/stocks', icon: Layers },
    ];

    return (
        <div className="min-h-[calc(100vh-80px)] bg-gray-50 flex flex-col md:flex-row -mt-8">
            {/* Sidebar */}
            <div className="w-full md:w-64 bg-white border-r border-gray-200 flex-shrink-0 z-10 pt-8">
                <div className="p-6 border-b border-gray-100">
                    <h2 className="text-xl font-serif font-bold text-gray-900 tracking-tight">Admin Control</h2>
                    <p className="text-sm text-gray-500 font-light mt-1">Welcome, {adminName}</p>
                </div>

                <nav className="p-4 space-y-2">
                    {navItems.map((item) => {
                        const isActive = pathname === item.path;
                        const Icon = item.icon;

                        return (
                            <Link
                                key={item.name}
                                href={item.path}
                                className={`flex items-center px-4 py-3 text-sm font-medium transition-colors ${isActive
                                    ? 'bg-gold-50 text-gold-700 border-r-2 border-gold-500'
                                    : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                                    }`}
                            >
                                <Icon size={18} className="mr-3 shrink-0" />
                                {item.name}
                            </Link>
                        );
                    })}
                </nav>

                <div className="p-4 border-t border-gray-100 absolute bottom-0 w-full md:w-64">
                    <button
                        onClick={handleLogout}
                        className="flex w-full items-center px-4 py-3 text-sm font-medium text-red-600 hover:bg-red-50 hover:text-red-700 transition-colors"
                    >
                        <LogOut size={18} className="mr-3 shrink-0" />
                        Sign Out
                    </button>
                </div>
            </div>

            {/* Main Content */}
            <div className="flex-1 p-8 md:p-12 overflow-y-auto w-full max-w-7xl mx-auto pt-16">
                {children}
            </div>
        </div>
    );
}
