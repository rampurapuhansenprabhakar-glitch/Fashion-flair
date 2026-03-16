'use client';

import Link from 'next/link';
import Image from 'next/image';
import { motion } from 'framer-motion';

export default function ProductCard({ product }) {
    const colorsToRender = (() => {
        const globalColors = product.colors || [];
        const variantColors = (product.variants || []).map(v => v.color).filter(Boolean);
        return [...new Set([...globalColors, ...variantColors])];
    })();

    const mainImage = ((product.images && product.images.length > 0) ? product.images[0] : (product.variants && product.variants.length > 0 && product.variants[0].images.length > 0 ? product.variants[0].images[0] : 'https://placehold.co/800x1000/000000/FFFFFF/png?text=Fashion+Flair'));
    const altImage = ((product.images && product.images.length > 1) ? product.images[1] : (product.variants && product.variants.length > 0 && product.variants[0].images.length > 1 ? product.variants[0].images[1] : null));

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            whileHover={{ y: -5 }}
            className="group"
        >
            <Link href={`/product/${product._id || product.productId}`}>
                <div className="relative aspect-[3/4] overflow-hidden bg-gray-100 mb-4">
                    <Image
                        src={mainImage}
                        alt={product.productName}
                        fill
                        className="object-cover object-center transition-transform duration-700 group-hover:scale-105"
                    />
                    {altImage && (
                        <Image
                            src={altImage}
                            alt={`${product.productName} alternate view`}
                            fill
                            className="object-cover object-center absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-700"
                        />
                    )}
                </div>

                <div className="space-y-1 text-center">
                    <h3 className="text-sm font-medium text-gray-900 line-clamp-1">{product.productName}</h3>
                    {colorsToRender.length ? (
                        <p className="text-xs text-gray-500 mb-1">{colorsToRender.join(' • ')}</p>
                    ) : null}
                    <p className="text-sm text-gray-500 capitalize hidden">{product.category}</p>
                    <p className="text-sm font-semibold text-gray-900">₹{product.price}</p>
                </div>
            </Link>
        </motion.div>
    );
}
