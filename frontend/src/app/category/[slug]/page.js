import ProductCard from '@/components/product/ProductCard';

// This would typically fetch from your backend API
const mockProducts = {
    shirts: [
        { _id: '1', productId: 'S1', productName: 'Classic White Oxford', category: 'shirts', price: 1999, images: ['https://images.unsplash.com/photo-1596755094514-f87e32f85e2c?w=800&q=80'] },
        { _id: '2', productId: 'S2', productName: 'Linen Blend Navy Shirt', category: 'shirts', price: 2199, images: ['https://images.unsplash.com/photo-1602810318383-e386cc2a3ce3?w=800&q=80'] },
        { _id: '3', productId: 'S3', productName: 'Striped Casual Shirt', category: 'shirts', price: 1799, images: ['https://images.unsplash.com/photo-1598033129183-c4f50c736f10?w=800&q=80'] },
    ],
    't-shirts': [
        { _id: '4', productId: 'T1', productName: 'Essential Black Tee', category: 't-shirts', price: 999, images: ['https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=800&q=80'] },
        { _id: '5', productId: 'T2', productName: 'Supima Cotton White Tee', category: 't-shirts', price: 1299, images: ['https://images.unsplash.com/photo-1581655353564-df123a1eb820?w=800&q=80'] },
    ],
    pants: [
        { _id: '6', productId: 'P1', productName: 'Tailored Chino Pants', category: 'pants', price: 2499, images: ['https://images.unsplash.com/photo-1624378439575-d5ead22c95e1?w=800&q=80'] },
    ],
    tracks: [
        { _id: '7', productId: 'TR1', productName: 'Performance Track Pants', category: 'tracks', price: 1799, images: ['https://images.unsplash.com/photo-1584865288642-42078afe6942?w=800&q=80'] },
    ]
};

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

export default async function CategoryPage({ params }) {
    const { slug } = await params;

    // Fetch products from your API
    let rawProducts = [];
    try {
        const res = await fetch(
            `${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000'}/api/products?category=${encodeURIComponent(slug)}`,
            {
                cache: 'no-store',
                // Do not let an unavailable products service hold the whole page open.
                signal: AbortSignal.timeout(8000),
            }
        );
        if (res.ok) {
            const data = await res.json();
            rawProducts = data.products || data;
        }
    } catch (err) {
        console.error("Failed to fetch products:", err);
    }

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
                    <span className="text-gray-500">{rawProducts.length} Products</span>

                    <div className="flex space-x-6">
                        <button className="text-gray-900 hover:text-gold-600 transition-colors uppercase tracking-wider font-medium">Filter</button>
                        <button className="text-gray-900 hover:text-gold-600 transition-colors uppercase tracking-wider font-medium">Sort</button>
                    </div>
                </div>
            </div>

            {/* Product Grid */}
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
                {rawProducts.length > 0 ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-x-8 gap-y-12">
                        {rawProducts.map((product) => (
                            <ProductCard key={product._id} product={product} />
                        ))}
                    </div>
                ) : (
                    <div className="text-center py-20">
                        <h3 className="text-xl font-medium text-gray-900 mb-2">No products found</h3>
                        <p className="text-gray-500">We're currently updating our catalog for this category.</p>
                    </div>
                )}
            </div>
        </div>
    );
}
