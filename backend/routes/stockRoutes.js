const express = require('express');
const router = express.Router();
const Product = require('../models/Product');
const { protectAdmin } = require('../middleware/authMiddleware');

// @desc    Add stock to a specific SKU
// @route   POST /api/stock/add
// @access  Private/Admin
router.post('/add', protectAdmin, async (req, res) => {
    try {
        const { productId, color, size, quantity } = req.body;

        const product = await Product.findById(productId);
        if (!product) return res.status(404).json({ message: 'Product not found' });

        let sku = product.skus.find(s => s.color === color && s.size === size);

        if (sku) {
            sku.inventory.totalAdded += Number(quantity);
        } else {
            // Create new SKU if it doesn't exist
            const skuString = `${product.productName.replace(/\\s+/g, '-').toUpperCase()}-${color.toUpperCase()}-${size.toUpperCase()}`;
            product.skus.push({
                skuString,
                color,
                size,
                inventory: {
                    totalAdded: Number(quantity),
                    onlineSold: 0,
                    offlineSold: 0
                }
            });
        }

        await product.save();
        res.json(product);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// @desc    Record an offline sale for a specific SKU
// @route   POST /api/stock/offline-sale
// @access  Private/Admin
router.post('/offline-sale', protectAdmin, async (req, res) => {
    try {
        const { productId, color, size, quantity } = req.body;

        const product = await Product.findById(productId);
        if (!product) return res.status(404).json({ message: 'Product not found' });

        let sku = product.skus.find(s => s.color === color && s.size === size);

        if (!sku) {
            return res.status(400).json({ message: 'SKU not found for this color and size' });
        }

        const remaining = sku.inventory.totalAdded - sku.inventory.onlineSold - sku.inventory.offlineSold;

        if (remaining < quantity) {
            return res.status(400).json({ message: 'Not enough stock available for this offline sale' });
        }

        sku.inventory.offlineSold += Number(quantity);
        await product.save();

        res.json(product);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

module.exports = router;
