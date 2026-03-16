const express = require('express');
const router = express.Router();
const Product = require('../models/Product');
const { protectAdmin } = require('../middleware/authMiddleware');

// @desc    Fetch all products (optional query for category/search)
// @route   GET /api/products
// @access  Public
router.get('/', async (req, res) => {
    try {
        const keyword = req.query.keyword
            ? {
                $or: [
                    { productName: { $regex: req.query.keyword, $options: 'i' } },
                    { category: { $regex: req.query.keyword, $options: 'i' } },
                ],
            }
            : {};

        const categoryFilter = req.query.category ? { category: req.query.category } : {};
        const adminFilter = req.query.admin === 'true' ? {} : { stock: { $gt: 0 } };

        const products = await Product.find({ ...keyword, ...categoryFilter, ...adminFilter });
        res.json(products);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// @desc    Fetch single product
// @route   GET /api/products/:id
// @access  Public
router.get('/:id', async (req, res) => {
    try {
        const product = await Product.findById(req.params.id);

        if (product) {
            res.json(product);
        } else {
            res.status(404).json({ message: 'Product not found' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// @desc    Create a product
// @route   POST /api/products
// @access  Private/Admin
router.post('/', protectAdmin, async (req, res) => {
    try {
        const {
            productId,
            productName,
            category,
            description,
            price,
            colors,
            sizes,
            images,
            stock,
            variants,
        } = req.body;

        const product = new Product({
            productId,
            productName,
            category,
            description,
            price,
            colors,
            sizes,
            images,
            stock,
            variants,
        });

        const createdProduct = await product.save();
        res.status(201).json(createdProduct);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// @desc    Update a product
// @route   PUT /api/products/:id
// @access  Private/Admin
router.put('/:id', protectAdmin, async (req, res) => {
    try {
        const {
            productName,
            category,
            description,
            price,
            colors,
            sizes,
            images,
            stock,
            variants,
        } = req.body;

        const product = await Product.findById(req.params.id);

        if (product) {
            product.productName = productName || product.productName;
            product.category = category || product.category;
            product.description = description || product.description;
            product.price = price || product.price;
            product.colors = colors || product.colors;
            product.sizes = sizes || product.sizes;
            product.images = images || product.images;
            product.stock = stock !== undefined ? stock : product.stock;
            product.variants = variants || product.variants;

            const updatedProduct = await product.save();
            res.json(updatedProduct);
        } else {
            res.status(404).json({ message: 'Product not found' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// @desc    Delete a product
// @route   DELETE /api/products/:id
// @access  Private/Admin
router.delete('/:id', protectAdmin, async (req, res) => {
    try {
        const product = await Product.findById(req.params.id);

        if (product) {
            await Product.deleteOne({ _id: product._id });
            res.json({ message: 'Product removed' });
        } else {
            res.status(404).json({ message: 'Product not found' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

module.exports = router;
