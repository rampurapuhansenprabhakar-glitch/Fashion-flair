'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import ProductCard from '@/components/product/ProductCard';

const categoryTitles = {
    shirts: 'Premium Shirts',
    't-shirts': 'Essential T-Shirts',
    pants: 'Tailored Pants',
    tracks: 'Active Tracks'
};

const categoryDescriptions = {
    shirts: 'Discover our collection of premium shirts, crafted for the modern gentleman. From crisp oxfords to relaxed linens.',
    't-shirts': 'Elevate your everyday basics with our essential t-shirts, made from the finest cotton for ultimate comfort.',
    pants: 'Find your perfect fit with our range of tailored pants. Designed for versatility and timeless style.',
    tracks: 'Performance meets luxury with our active tracks. Engineered for movement without compromising on style.'
};

export default function CategoryPage({ params }) {
    const [slug, setSlug] = useState('');
    const [rawProducts, setRawProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [loadError, setLoadError] = useState(false);
    const [inStockOnly, setInStockOnly] = useState(false);
    const [sortOrder, setSortOrder] = useState('default');
    const [openMenu, setOpenMenu] = useState('');

    useEffect(() => {
        Promise.resolve(params).then(({ slug: routeSlug }) => setSlug(routeSlug));
    }, [params]);

    const loadProducts = useCallback(async (routeSlug, retries = 2) => {
        setLoading(true);
        setLoadError(false);
        const api = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

        for (let attempt = 0; attempt <= retries; attempt += 1) {
            try {
                const response = await fetch(
                    `${api}/api/products?category=${encodeURIComponent(routeSlug)}`,
                    { cache: 'no-store', signal: AbortSignal.timeout(70000) }
                );
                if (!response.ok) throw new Error(`Product service returned ${response.status}`);
                const data = await response.json();
                const products = data.products || data;
                if (!Array.isArray(products)) throw new Error('Product service returned invalid data');
                setRawProducts(products);
                setLoading(false);
                return;
            } catch (error) {
                if (attempt < retries) {
                    await new Promise(resolve => setTimeout(resolve, 2500));
                    continue;
                }
                console.error('Failed to fetch products:', error);
                setLoadError(true);
                setLoading(false);
            }
        }
    }, []);

    useEffect(() => {
        if (slug) loadProducts(slug);
    }, [slug, loadProducts]);

    const visibleProducts = useMemo(() => {
        let products = inStockOnly
            ? rawProducts.filter(product => (product.stock ?? 0) > 0)
            : [...rawProducts];
        if (sortOrder === 'price-asc') products.sort((a, b) => a.price - b.price);
        if (sortOrder === 'price-desc') products.sort((a, b) => b.price - a.price);
        return products;
    }, [rawProducts, inStockOnly, sortOrder]);

    return (
        <div className="min-h-screen bg-white">
            {/* Category Header */}
            <div className="bg-gray-50 py-16 md:py-24 border-b border-gray-100">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
                    <h1 className="text-4xl md:text-5xl font-serif font-bold text-gray-900 mb-6 capitalize tracking-tight">
                        {categoryTitles[slug] || slug.replace('-', ' ')}
                    </h1>
                    <p className="text-lg text-gray-600 max-w-2xl mx-auto font-light leading-relaxed">
                        {categoryDescriptions[slug] || 'Explore our exclusive collection.'}
                    </p>
                </div>
            </div>

            {/* Toolbar */}
            <div className="border-b border-gray-100">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex justify-between items-center text-sm">
                    <span className="text-gray-500">{loading ? 'Loading products…' : `${visibleProducts.length} Products`}</span>

                    <div className="flex space-x-6 relative">
                        <div className="relative">
                            <button onClick={() => setOpenMenu(openMenu === 'filter' ? '' : 'filter')} className="text-gray-900 hover:text-gold-600 transition-colors uppercase tracking-wider font-medium">Filter</button>
                            {openMenu === 'filter' && <button onClick={() => setInStockOnly(!inStockOnly)} className="absolute right-0 top-8 z-10 whitespace-nowrap bg-white border border-gray-200 shadow-md px-4 py-3 text-sm">{inStockOnly ? '✓ ' : ''}In stock only</button>}
                        </div>
                        <div className="relative">
                            <button onClick={() => setOpenMenu(openMenu === 'sort' ? '' : 'sort')} className="text-gray-900 hover:text-gold-600 transition-colors uppercase tracking-wider font-medium">Sort</button>
                            {openMenu === 'sort' && <div className="absolute right-0 top-8 z-10 min-w-44 bg-white border border-gray-200 shadow-md py-1 text-sm">
                                <button onClick={() => { setSortOrder('default'); setOpenMenu(''); }} className="block w-full text-left px-4 py-2 hover:bg-gray-50">Featured</button>
                                <button onClick={() => { setSortOrder('price-asc'); setOpenMenu(''); }} className="block w-full text-left px-4 py-2 hover:bg-gray-50">Price: low to high</button>
                                <button onClick={() => { setSortOrder('price-desc'); setOpenMenu(''); }} className="block w-full text-left px-4 py-2 hover:bg-gray-50">Price: high to low</button>
                            </div>}
                        </div>
                    </div>
                </div>
            </div>

            {/* Product Grid */}
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
                {loading ? (
                    <div className="text-center py-20" role="status">
                        <div className="w-8 h-8 mx-auto mb-4 rounded-full border-2 border-t-[#d4af37] border-gray-200 animate-spin" />
                        <h3 className="text-xl font-medium text-gray-900 mb-2">Waking up the store</h3>
                        <p className="text-gray-500">The catalog is starting. Your products will appear as soon as it is ready.</p>
                    </div>
                ) : loadError ? (
                    <div className="text-center py-20">
                        <h3 className="text-xl font-medium text-gray-900 mb-2">We couldn&apos;t load the catalog</h3>
                        <p className="text-gray-500 mb-5">Please try again in a moment.</p>
                        <button onClick={() => loadProducts(slug)} className="bg-black text-white px-6 py-3 text-sm uppercase tracking-widest hover:bg-[#d4af37] transition-colors">Try again</button>
                    </div>
                ) : visibleProducts.length > 0 ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-x-8 gap-y-12">
                        {visibleProducts.map((product) => (
                            <ProductCard key={product._id} product={product} />
                        ))}
                    </div>
                ) : (
                    <div className="text-center py-20">
                        <h3 className="text-xl font-medium text-gray-900 mb-2">No products found</h3>
                        <p className="text-gray-500">We&apos;re currently updating our catalog for this category.</p>
                    </div>
                )}
            </div>
        </div>
    );
}
