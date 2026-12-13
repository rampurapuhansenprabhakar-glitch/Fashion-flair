const express = require('express');
const router = express.Router();
const Order = require('../models/Order');
const Product = require('../models/Product');
const { protectAdmin } = require('../middleware/authMiddleware');
const { sendOrderConfirmationEmail, sendOrderStatusEmail } = require('../utils/sendEmail');

// @desc    Get orders by customer email (for logged-in users)
// @route   GET /api/orders/by-email?email=X
// @access  Public
router.get('/by-email', async (req, res) => {
    try {
        const { email } = req.query;
        if (!email) return res.status(400).json({ message: 'Email is required' });
        const orders = await Order.find({ email }).sort({ createdAt: -1 });
        res.json(orders);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// @desc    Create new order
// @route   POST /api/orders
// @access  Public
router.post('/', async (req, res) => {
    try {
        const {
            orderId,
            customerName,
            email,
            phone,
            address,
            city,
            state,
            pincode,
            products,
            totalAmount,
            paymentMethod,
        } = req.body;

        // Online orders must go through the verified Razorpay flow. Never mark a
        // public order as paid based only on a browser-supplied payment method.
        if (paymentMethod !== 'COD') {
            return res.status(400).json({ message: 'Online payments must be completed through secure checkout.' });
        }

        if (products && products.length === 0) {
            return res.status(400).json({ message: 'No order items' });
        } else {
            // Check inventory first
            for (const item of products) {
                const productDb = await Product.findById(item.product);
                if (!productDb) {
                    return res.status(404).json({ message: `Product not found: ${item.name}` });
                }

                if (productDb.skus && productDb.skus.length > 0 && item.color && item.size) {
                    const sku = productDb.skus.find(s => s.color === item.color && s.size === item.size);
                    if (sku) {
                        const remaining = sku.inventory.totalAdded - sku.inventory.onlineSold - sku.inventory.offlineSold;
                        if (remaining < item.qty) {
                            return res.status(400).json({ message: `Not enough stock for ${item.name} (${item.color}, ${item.size}). Only ${remaining} left.` });
                        }
                    } else {
                        return res.status(400).json({ message: `Stock variant not registered for ${item.name} (${item.color}, ${item.size})` });
                    }
                } else {
                    // Fallback to legacy tracking if no SKU is configured
                    if (productDb.stock < item.qty) {
                        return res.status(400).json({ message: `Not enough stock for ${item.name}` });
                    }
                }
            }

            // Deduct stock (or realistically, increment onlineSold)
            for (const item of products) {
                const productDb = await Product.findById(item.product);

                if (productDb.skus && productDb.skus.length > 0 && item.color && item.size) {
                    const sku = productDb.skus.find(s => s.color === item.color && s.size === item.size);
                    if (sku) {
                        sku.inventory.onlineSold += item.qty;
                    }
                } else {
                    // Fallback to legacy tracking
                    productDb.stock -= item.qty;
                }

                await productDb.save();
            }

            const order = new Order({
                orderId,
                customerName,
                email,
                phone,
                address,
                city,
                state,
                pincode,
                products,
                totalAmount,
                paymentMethod,
                paymentStatus: paymentMethod === 'COD' ? 'Pending' : 'Paid',
            });

            const createdOrder = await order.save();

            // Send confirmation email asynchronously (don't block API response)
            sendOrderConfirmationEmail(createdOrder).catch(console.error);

            res.status(201).json(createdOrder);
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// @desc    Get order by ID
// @route   GET /api/orders/:id
// @access  Public (Normally private, but public for demo if users don't have accounts)
router.get('/:id', async (req, res) => {
    try {
        const order = await Order.findById(req.params.id);

        if (order) {
            res.json(order);
        } else {
            res.status(404).json({ message: 'Order not found' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// @desc    Get all orders
// @route   GET /api/orders
// @access  Private/Admin
router.get('/', protectAdmin, async (req, res) => {
    try {
        const orders = await Order.find({}).sort({ createdAt: -1 });
        res.json(orders);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: error.message });
    }
});

// @desc    Update order status
// @route   PUT /api/orders/:id/status
// @access  Private/Admin
router.put('/:id/status', protectAdmin, async (req, res) => {
    try {
        const order = await Order.findById(req.params.id);

        if (order) {
            const previousStatus = order.orderStatus;
            order.orderStatus = req.body.orderStatus || order.orderStatus;

            const updatedOrder = await order.save();

            // Only trigger email if status actually changed to a notifiable state
            if (req.body.orderStatus && req.body.orderStatus !== previousStatus &&
                (req.body.orderStatus === 'Shipped' || req.body.orderStatus === 'Delivered')) {
                sendOrderStatusEmail(updatedOrder, req.body.orderStatus).catch(console.error);
            }

            res.json(updatedOrder);
        } else {
            res.status(404).json({ message: 'Order not found' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

module.exports = router;
