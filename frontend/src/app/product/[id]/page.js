'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';
import { motion, AnimatePresence } from 'framer-motion';
import useCartStore from '@/lib/store';
import { Minus, Plus, ShoppingBag, ChevronRight } from 'lucide-react';
import Link from 'next/link';
import axios from 'axios';
import { useParams } from 'next/navigation';

// No mock product anymore
const mockProduct = {
    _id: '1',
    productId: 'S1',
    productName: 'Classic White Oxford Shirt',
    category: 'shirts',
    description: 'A timeless wardrobe essential. Crafted from premium 100% cotton oxford cloth, this shirt features a tailored fit that flatters without restricting movement. The durable fabric grows softer with every wash, ensuring it remains your go-to piece for years. Features a classic button-down collar, single chest pocket, and mother-of-pearl buttons.',
    price: 1999,
    colors: ['White', 'Light Blue', 'Navy'],
    sizes: ['S', 'M', 'L', 'XL'],
    images: [
        'https://images.unsplash.com/photo-1596755094514-f87e32f85e2c?w=800&q=80',
        'https://images.unsplash.com/photo-1602810318383-e386cc2a3ce3?w=800&q=80',
        'https://images.unsplash.com/photo-1598033129183-c4f50c736f10?w=800&q=80'
    ],
    stock: 25
};

export default function ProductPage() {
    const params = useParams();
    const id = params.id;
    const [product, setProduct] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchProduct = async () => {
            try {
                const { data } = await axios.get(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000'}/api/products/${id}`);
                setProduct(data);
                setSelectedSize(data.sizes?.[0] || '');

                // Prioritize global colors if they exist to match UI rendering, otherwise fallback to variants
                if (data.colors && data.colors.length > 0) {
                    setSelectedColor(data.colors[0]);
                } else if (data.variants && data.variants.length > 0) {
                    setSelectedColor(data.variants[0].color);
                } else {
                    setSelectedColor('');
                }
            } catch (err) {
                console.error("Failed to fetch product:", err);
            } finally {
                setLoading(false);
            }
        };
        if (id) fetchProduct();
    }, [id]);

    const [selectedImage, setSelectedImage] = useState(0);
    const [selectedSize, setSelectedSize] = useState('');
    const [selectedColor, setSelectedColor] = useState('');
    const [quantity, setQuantity] = useState(1);
    const [isAdding, setIsAdding] = useState(false);

    // Compute remaining stock dynamically based on exact Color + Size SKU ledger
    const currentVariantStock = (() => {
        if (!product) return 0;

        if (product.skus && product.skus.length > 0 && selectedColor && selectedSize) {
            const sku = product.skus.find(s => s.color === selectedColor && s.size === selectedSize);
            if (sku) {
                return Math.max(0, sku.inventory.totalAdded - sku.inventory.onlineSold - sku.inventory.offlineSold);
            } else {
                return 0; // SKU combination has not been logged in inventory yet
            }
        }

        return product.stock || 0; // Fallback for legacy items without a SKU array
    })();

    // Compute active images based on selected color variant
    const activeImages = (() => {
        if (!product) return [];
        // First, explicitly check if a variant matches the color and has uploaded images
        if (product.variants && product.variants.length > 0 && selectedColor) {
            const variant = product.variants.find(v =>
                v.color && v.color.trim().toLowerCase() === selectedColor.trim().toLowerCase()
            );
            if (variant && variant.images && variant.images.length > 0) {
                return variant.images;
            }
        }
        // If no specifically mapped variant images exist for this color, fallback to global images
        return product.images || [];
    })();

    // Reset selectedImage index if we change colors and activeImages shrinks
    useEffect(() => {
        if (selectedImage >= activeImages.length) {
            setSelectedImage(0);
        }
    }, [selectedColor, activeImages.length, selectedImage]);

    const addToCart = useCartStore((state) => state.addToCart);

    const handleAddToCart = () => {
        setIsAdding(true);
        addToCart(product, selectedSize, selectedColor, quantity);
        setTimeout(() => setIsAdding(false), 800);
    };

    if (loading) return <div className="min-h-screen flex items-center justify-center">Loading product...</div>;
    if (!product) return <div className="min-h-screen flex items-center justify-center">Product not found.</div>;

    return (
        <div className="bg-white min-h-screen pb-24">
            {/* Breadcrumbs */}
            <div className="bg-gray-50 border-b border-gray-100 py-4">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center text-sm text-gray-500">
                    <Link href="/" className="hover:text-gold-600 transition-colors">Home</Link>
                    <ChevronRight size={14} className="mx-2" />
                    <Link href={`/category/${product.category}`} className="capitalize hover:text-gold-600 transition-colors">{product.category}</Link>
                    <ChevronRight size={14} className="mx-2" />
                    <span className="text-gray-900 truncate max-w-[200px] md:max-w-xs">{product.productName}</span>
                </div>
            </div>

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
                <div className="lg:grid lg:grid-cols-2 lg:gap-x-12 xl:gap-x-16">

                    {/* Image Gallery */}
                    <div className="flex flex-col-reverse lg:flex-row gap-4 lg:gap-6 mb-12 lg:mb-0">
                        {/* Thumbnails */}
                        <div className="flex lg:flex-col gap-4 overflow-x-auto lg:overflow-y-auto pb-2 lg:pb-0 lg:w-24 shrink-0 hide-scrollbar">
                            {activeImages.map((img, idx) => (
                                <button
                                    key={idx}
                                    onClick={() => setSelectedImage(idx)}
                                    className={`relative w-20 lg:w-full aspect-[3/4] shrink-0 overflow-hidden transition-all duration-300 border-2 ${selectedImage === idx ? 'border-gold-500 ring-1 ring-gold-500/50' : 'border-transparent opacity-70 hover:opacity-100'}`}
                                >
                                    <Image src={img} alt={`Thumbnail ${idx + 1}`} fill className="object-cover" />
                                </button>
                            ))}
                        </div>

                        {/* Main Image */}
                        <div className="relative w-full aspect-[3/4] bg-gray-100 overflow-hidden">
                            <AnimatePresence mode="wait">
                                <motion.div
                                    key={`${selectedColor}-${selectedImage}`}
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    exit={{ opacity: 0 }}
                                    transition={{ duration: 0.4 }}
                                    className="absolute inset-0"
                                >
                                    <Image
                                        src={activeImages.length > 0 ? activeImages[selectedImage] : 'https://placehold.co/800x1000/000000/FFFFFF/png?text=Fashion+Flair'}
                                        alt={product.productName}
                                        fill
                                        className="object-cover object-center w-full h-full"
                                        priority
                                    />
                                </motion.div>
                            </AnimatePresence>
                        </div>
                    </div>

                    {/* Product Details */}
                    <div className="mt-8 lg:mt-0 flex flex-col justify-center">
                        <h1 className="text-3xl sm:text-4xl font-serif font-bold text-gray-900 tracking-tight mb-2">
                            {product.productName}
                        </h1>
                        <p className="text-2xl font-light text-gray-900 mb-8">
                            ₹{product.price.toLocaleString('en-IN')}
                        </p>

                        {/* Colors */}
                        {(() => {
                            // Merge global default colors and variant colors, then remove duplicates
                            let colorsToRender = [];
                            const globalColors = product.colors || [];
                            const variantColors = (product.variants || []).map(v => v.color).filter(Boolean);
                            colorsToRender = [...new Set([...globalColors, ...variantColors])];

                            if (colorsToRender.length === 0) return null;

                            return (
                                <div className="mb-8">
                                    <div className="flex justify-between text-sm mb-3 text-gray-900">
                                        <span className="font-medium">Color:</span>
                                        <span className="text-gray-500">{selectedColor}</span>
                                    </div>
                                    <div className="flex flex-wrap gap-3">
                                        {colorsToRender.map(color => (
                                            <button
                                                key={color}
                                                onClick={() => setSelectedColor(color)}
                                                className={`px-4 py-2 border text-sm transition-all duration-200 ${selectedColor === color
                                                    ? 'border-gray-900 text-gray-900 bg-gray-50 ring-1 ring-gray-900'
                                                    : 'border-gray-200 text-gray-600 hover:border-gray-400'
                                                    }`}
                                            >
                                                {color}
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            );
                        })()}

                        {/* Sizes */}
                        {product.sizes && product.sizes.length > 0 && (
                            <div className="mb-8">
                                <div className="flex justify-between text-sm mb-3">
                                    <span className="font-medium text-gray-900">Size:</span>
                                    <button className="text-gold-600 hover:text-gold-700 underline underline-offset-4 decoration-white hover:decoration-gold-600 transition-all">Size Guide</button>
                                </div>
                                <div className="flex flex-wrap gap-3">
                                    {product.sizes.map(size => (
                                        <button
                                            key={size}
                                            onClick={() => setSelectedSize(size)}
                                            className={`w-12 h-12 flex items-center justify-center border text-sm uppercase transition-all duration-200 ${selectedSize === size
                                                ? 'border-gray-900 bg-gray-900 text-white'
                                                : 'border-gray-200 text-gray-900 hover:border-gray-400 bg-white'
                                                }`}
                                        >
                                            {size}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* Quantity */}
                        <div className="mb-10">
                            <span className="block text-sm font-medium text-gray-900 mb-3">Quantity:</span>
                            <div className="flex items-center border border-gray-300 w-32">
                                <button
                                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                                    className="w-10 h-12 flex items-center justify-center text-gray-500 hover:text-gray-900 hover:bg-gray-50 transition-colors"
                                >
                                    <Minus size={16} />
                                </button>
                                <input
                                    type="number"
                                    value={quantity}
                                    readOnly
                                    className="w-12 h-12 text-center text-gray-900 border-none font-medium focus:ring-0 [&::-webkit-inner-spin-button]:appearance-none"
                                />
                                <button
                                    onClick={() => setQuantity(Math.min(currentVariantStock, quantity + 1))}
                                    className="w-10 h-12 flex items-center justify-center text-gray-500 hover:text-gray-900 hover:bg-gray-50 transition-colors"
                                >
                                    <Plus size={16} />
                                </button>
                            </div>
                        </div>

                        {/* Actions */}
                        <div className="flex flex-col sm:flex-row gap-4 mb-12">
                            <button
                                onClick={handleAddToCart}
                                disabled={currentVariantStock === 0}
                                className={`flex-1 flex items-center justify-center h-14 px-8 text-sm font-bold uppercase tracking-widest transition-all duration-300 ${isAdding
                                    ? 'bg-green-600 text-white'
                                    : currentVariantStock === 0
                                        ? 'bg-gray-200 text-gray-500 cursor-not-allowed'
                                        : 'bg-black text-white hover:bg-gold-600 shadow-md hover:shadow-lg'
                                    }`}
                            >
                                {isAdding ? (
                                    <span>Added to Cart</span>
                                ) : currentVariantStock === 0 ? (
                                    <span>Out of Stock</span>
                                ) : (
                                    <>
                                        <ShoppingBag size={18} className="mr-3" />
                                        <span>Add to Cart</span>
                                    </>
                                )}
                            </button>
                        </div>

                        {/* Description Tab (Simplified for elegance) */}
                        <div className="border-t border-gray-100 pt-8">
                            <h3 className="text-sm font-medium text-gray-900 mb-4 uppercase tracking-wider">Product Description</h3>
                            <p className="text-gray-600 text-sm leading-relaxed font-light">
                                {product.description}
                            </p>

                            <ul className="mt-6 space-y-2 text-sm text-gray-500 font-light list-disc pl-5">
                                <li>Premium Quality Materials</li>
                                <li>Expert tailoring and finish</li>
                                <li>Designed for modern comfort and style</li>
                                <li>Dry clean recommended</li>
                            </ul>
                        </div>

                    </div>
                </div>
            </div>
        </div>
    );
}
