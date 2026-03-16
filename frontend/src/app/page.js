'use client';

import { motion } from 'framer-motion';
import { useEffect, useState } from 'react';
import axios from 'axios';
import Link from 'next/link';
import Image from 'next/image';
import ProductCard from '@/components/product/ProductCard';

export default function Home() {
  const [featuredProducts, setFeaturedProducts] = useState([]);

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const { data } = await axios.get(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000'}/api/products?limit=4`);
        setFeaturedProducts(data.products || data);
      } catch (error) {
        console.error('Error fetching featured products', error);
      }
    };
    fetchProducts();
  }, []);

  return (
    <div className="flex flex-col min-h-screen">
      {/* Hero Section */}
      <section className="relative h-[85vh] flex items-center justify-center overflow-hidden">
        <div className="absolute inset-0 z-0">
          <Image
            src="/hero.jpg"
            alt="Fashion Flair Hero"
            fill
            className="object-cover object-center"
            priority
          />
          <div className="absolute inset-0 bg-black/40" /> {/* Clean dark overlay */}
        </div>

        <div className="relative z-10 text-center px-4 max-w-4xl mx-auto">
          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="text-4xl md:text-6xl lg:text-7xl font-serif font-bold text-white mb-6 tracking-tight"
          >
            Redefining <span className="text-gold-500 italic">Modern</span> Elegance
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.4 }}
            className="text-lg md:text-xl text-gray-200 mb-10 font-light max-w-2xl mx-auto"
          >
            Discover our curated collection of premium menswear, designed for the contemporary gentleman who values style and substance.
          </motion.p>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.6 }}
          >
            <Link href="/category/shirts" className="inline-block bg-white text-black px-10 py-4 text-sm font-bold tracking-widest uppercase hover:bg-gold-500 hover:text-white transition-colors duration-300">
              Shop Collection
            </Link>
          </motion.div>
        </div>
      </section>

      {/* Brand Story */}
      <section className="py-24 bg-white">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="text-3xl md:text-4xl font-serif font-bold mb-8"
          >
            The Fashion Flair Story
          </motion.h2>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="text-lg text-gray-600 leading-relaxed font-light"
          >
            Born from a passion for exceptional tailoring and quality fabrics, Fashion Flair was established to bridge the gap between luxury construction and accessible pricing. Every garment we create is a testament to our commitment to craftsmanship. We don't just make clothing; we design confidence. Our collections transition seamlessly from the boardroom to the weekend, ensuring you always make the right impression.
          </motion.p>
        </div>
      </section>

      {/* Featured Products */}
      <section className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-end mb-12">
            <div>
              <h2 className="text-3xl font-serif font-bold mb-2">Featured Highlights</h2>
              <p className="text-gray-500">Handpicked selections for the season</p>
            </div>
            <Link href="/category/shirts" className="hidden border-b border-black md:inline-block text-sm font-medium hover:text-gold-600 hover:border-gold-600 transition-colors pb-1">
              View All
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {featuredProducts.map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>
          <div className="mt-8 text-center md:hidden">
            <Link href="/category/shirts" className="inline-block border-b border-black text-sm font-medium hover:text-gold-600 hover:border-gold-600 transition-colors pb-1">
              View All Highlights
            </Link>
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-serif font-bold mb-12 text-center">Shop by Category</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Category 1 */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5 }}
              className="relative aspect-square md:aspect-[4/3] group overflow-hidden"
            >
              <Image src="https://images.unsplash.com/photo-1603252109303-2751441dd157?w=800&q=80" alt="Shirts" fill className="object-cover transition-transform duration-700 group-hover:scale-105" />
              <div className="absolute inset-0 bg-black/20 group-hover:bg-black/40 transition-colors duration-500" />
              <div className="absolute inset-0 flex flex-col items-center justify-center p-6">
                <h3 className="text-white text-3xl font-serif font-bold mb-4">Premium Shirts</h3>
                <Link href="/category/shirts" className="bg-white text-black px-8 py-3 text-sm font-bold uppercase tracking-wider hover:bg-gold-500 hover:text-white transition-colors duration-300">
                  Shop Shirts
                </Link>
              </div>
            </motion.div>

            {/* Category 2 */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: 0.2 }}
              className="relative aspect-square md:aspect-[4/3] group overflow-hidden"
            >
              <Image src="https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=800&q=80" alt="T-Shirts" fill className="object-cover transition-transform duration-700 group-hover:scale-105" />
              <div className="absolute inset-0 bg-black/20 group-hover:bg-black/40 transition-colors duration-500" />
              <div className="absolute inset-0 flex flex-col items-center justify-center p-6">
                <h3 className="text-white text-3xl font-serif font-bold mb-4">Essential T-Shirts</h3>
                <Link href="/category/t-shirts" className="bg-white text-black px-8 py-3 text-sm font-bold uppercase tracking-wider hover:bg-gold-500 hover:text-white transition-colors duration-300">
                  Shop T-Shirts
                </Link>
              </div>
            </motion.div>

            {/* Category 3 */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5 }}
              className="relative aspect-square md:aspect-[4/3] group overflow-hidden"
            >
              <Image src="https://images.unsplash.com/photo-1542272604-787c3835535d?w=800&q=80" alt="Pants" fill className="object-cover transition-transform duration-700 group-hover:scale-105" />
              <div className="absolute inset-0 bg-black/20 group-hover:bg-black/40 transition-colors duration-500" />
              <div className="absolute inset-0 flex flex-col items-center justify-center p-6">
                <h3 className="text-white text-3xl font-serif font-bold mb-4">Tailored Pants</h3>
                <Link href="/category/pants" className="bg-white text-black px-8 py-3 text-sm font-bold uppercase tracking-wider hover:bg-gold-500 hover:text-white transition-colors duration-300">
                  Shop Pants
                </Link>
              </div>
            </motion.div>

            {/* Category 4 */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: 0.2 }}
              className="relative aspect-square md:aspect-[4/3] group overflow-hidden"
            >
              <Image src="https://images.unsplash.com/photo-1584865288642-42078afe6942?w=800&q=80" alt="Tracks" fill className="object-cover transition-transform duration-700 group-hover:scale-105" />
              <div className="absolute inset-0 bg-black/20 group-hover:bg-black/40 transition-colors duration-500" />
              <div className="absolute inset-0 flex flex-col items-center justify-center p-6">
                <h3 className="text-white text-3xl font-serif font-bold mb-4">Active Tracks</h3>
                <Link href="/category/tracks" className="bg-white text-black px-8 py-3 text-sm font-bold uppercase tracking-wider hover:bg-gold-500 hover:text-white transition-colors duration-300">
                  Shop Tracks
                </Link>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Best Sellers */}
      <section className="py-20 bg-gray-900 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-serif font-bold mb-4">Our Best Sellers</h2>
            <p className="text-gray-400">The most loved pieces by our community</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {featuredProducts.slice().reverse().map((product) => (
              <div key={`bs-${product._id}`}>
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5 }}
                  whileHover={{ y: -5 }}
                  className="group"
                >
                  <Link href={`/product/${product._id || product.productId}`}>
                    <div className="relative aspect-[3/4] bg-gray-100 overflow-hidden group">
                      <Image
                        src={((product.images && product.images.length > 0) ? product.images[0] : (product.variants && product.variants.length > 0 && product.variants[0].images.length > 0 ? product.variants[0].images[0] : 'https://placehold.co/800x1000/000000/FFFFFF/png?text=Fashion+Flair'))}
                        alt={product.productName}
                        fill
                        className="object-cover object-center transition-transform duration-700 ease-in-out group-hover:scale-105"
                      />
                    </div>
                    <div className="space-y-1 text-center">
                      <h3 className="text-sm font-medium text-white line-clamp-1">{product.productName}</h3>
                      {(() => {
                        const globalColors = product.colors || [];
                        const variantColors = (product.variants || []).map(v => v.color).filter(Boolean);
                        const colors = [...new Set([...globalColors, ...variantColors])];
                        return colors.length > 0 ? (
                          <p className="text-xs text-gray-400 mb-1">{colors.join(' • ')}</p>
                        ) : null;
                      })()}
                      <p className="text-sm font-semibold text-gold-500">₹{product.price}</p>
                    </div>
                  </Link>
                </motion.div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
