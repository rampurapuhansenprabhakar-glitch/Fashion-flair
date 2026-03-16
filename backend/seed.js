const mongoose = require('mongoose');
const dotenv = require('dotenv');
const connectDB = require('./config/db');
const Admin = require('./models/Admin');
const Product = require('./models/Product');
const Order = require('./models/Order');

dotenv.config();
connectDB();

const seedData = async () => {
    try {
        await Order.deleteMany();
        await Product.deleteMany();
        await Admin.deleteMany();

        const createdAdmin = await Admin.create({
            username: 'admin',
            password: 'password123',
        });

        const sampleProducts = [
            {
                productId: 'S1',
                productName: 'Classic White Oxford Shirt',
                category: 'shirts',
                description: 'A timeless wardrobe essential. Crafted from premium 100% cotton oxford cloth.',
                price: 1999,
                colors: ['White', 'Light Blue', 'Navy'],
                sizes: ['S', 'M', 'L', 'XL'],
                stock: 25,
                images: [
                    'https://images.pexels.com/photos/297933/pexels-photo-297933.jpeg?auto=compress&cs=tinysrgb&w=800',
                    'https://images.pexels.com/photos/297933/pexels-photo-297933.jpeg?auto=compress&cs=tinysrgb&w=800'
                ]
            },
            {
                productId: 'T1',
                productName: 'Essential Black Tee',
                category: 't-shirts',
                description: 'Premium cotton t-shirt for everyday wear.',
                price: 999,
                colors: ['Black', 'White', 'Grey'],
                sizes: ['M', 'L', 'XL'],
                stock: 50,
                images: [
                    'https://images.pexels.com/photos/10041258/pexels-photo-10041258.jpeg?auto=compress&cs=tinysrgb&w=800'
                ]
            },
            {
                productId: 'P1',
                productName: 'Tailored Chino Pants',
                category: 'pants',
                description: 'Classic chino pants with a tailored fit.',
                price: 2499,
                colors: ['Khaki', 'Navy', 'Olive'],
                sizes: ['30', '32', '34', '36'],
                stock: 30,
                images: [
                    'https://images.pexels.com/photos/1598507/pexels-photo-1598507.jpeg?auto=compress&cs=tinysrgb&w=800'
                ]
            },
            {
                productId: 'TR1',
                productName: 'Performance Track Pants',
                category: 'tracks',
                description: 'Lightweight track pants for athletic comfort.',
                price: 1799,
                colors: ['Black', 'Navy'],
                sizes: ['S', 'M', 'L'],
                stock: 40,
                images: [
                    'https://images.pexels.com/photos/3731256/pexels-photo-3731256.jpeg?auto=compress&cs=tinysrgb&w=800'
                ]
            }
        ];

        await Product.insertMany(sampleProducts);

        console.log('Data Imported!');
        process.exit();
    } catch (error) {
        console.error(`${error}`);
        process.exit(1);
    }
};

seedData();
