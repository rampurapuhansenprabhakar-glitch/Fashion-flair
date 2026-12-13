const express = require('express');
const Razorpay = require('razorpay');
const crypto = require('crypto');
const mongoose = require('mongoose');
const Order = require('../models/Order');
const Product = require('../models/Product');
const PaymentAttempt = require('../models/PaymentAttempt');

const router = express.Router();

const getRazorpayInstance = () => {
    const { RAZORPAY_KEY_ID, RAZORPAY_KEY_SECRET } = process.env;
    const isProduction = process.env.NODE_ENV === 'production' || process.env.RENDER === 'true';
    if (!RAZORPAY_KEY_ID || !RAZORPAY_KEY_SECRET || (isProduction && !RAZORPAY_KEY_ID.startsWith('rzp_live_'))) {
        const error = new Error('Razorpay credentials are not configured for this environment.');
        error.statusCode = 503;
        throw error;
    }

    return new Razorpay({ key_id: RAZORPAY_KEY_ID, key_secret: RAZORPAY_KEY_SECRET });
};

const requireCustomerDetails = (customer) => {
    const required = ['fullName', 'email', 'phone', 'address', 'city', 'state', 'pincode'];
    if (!customer || required.some((key) => !String(customer[key] || '').trim())) {
        const error = new Error('Complete all delivery details before paying.');
        error.statusCode = 400;
        throw error;
    }
};

const getAvailableStock = (product, color, size) => {
    if (product.skus?.length) {
        const sku = product.skus.find((entry) => entry.color === color && entry.size === size);
        if (!sku) return { available: 0, sku: null };
        const inventory = sku.inventory || {};
        return {
            available: (inventory.totalAdded || 0) - (inventory.onlineSold || 0) - (inventory.offlineSold || 0),
            sku,
        };
    }
    return { available: product.stock || 0, sku: null };
};

const validateAndPriceItems = async (items) => {
    if (!Array.isArray(items) || items.length === 0) {
        const error = new Error('Your cart is empty.');
        error.statusCode = 400;
        throw error;
    }

    const products = [];
    for (const item of items) {
        if (!mongoose.Types.ObjectId.isValid(item.product) || !Number.isInteger(item.quantity) || item.quantity < 1) {
            const error = new Error('One or more cart items are invalid.');
            error.statusCode = 400;
            throw error;
        }

        const product = await Product.findById(item.product);
        if (!product) {
            const error = new Error('A product in your cart is no longer available.');
            error.statusCode = 404;
            throw error;
        }

        const { available } = getAvailableStock(product, item.color, item.size);
        if (available < item.quantity) {
            const error = new Error(`Not enough stock for ${product.productName}.`);
            error.statusCode = 409;
            throw error;
        }

        const image = product.variants?.find((variant) => variant.color === item.color)?.images?.[0]
            || product.images?.[0]
            || 'https://placehold.co/800x1000/000000/FFFFFF/png?text=Fashion+Flair';

        products.push({
            product: product._id,
            name: product.productName,
            qty: item.quantity,
            price: product.price,
            image,
            size: item.size || '',
            color: item.color || '',
        });
    }

    return products;
};

const finalizePaidOrder = async (attempt, payment) => {
    const session = await mongoose.startSession();
    let finalOrder;
    let inventoryError;

    try {
        await session.withTransaction(async () => {
            const currentAttempt = await PaymentAttempt.findById(attempt._id).session(session);
            if (!currentAttempt) throw new Error('Payment checkout record expired.');

            if (currentAttempt.status === 'Completed') {
                finalOrder = await Order.findOne({ orderId: currentAttempt.orderId }).session(session);
                return;
            }
            if (currentAttempt.status !== 'Pending') throw new Error('This payment attempt is no longer active.');

            for (const item of currentAttempt.products) {
                const product = await Product.findById(item.product).session(session);
                if (!product) {
                    inventoryError = `A product in your order is no longer available.`;
                    const error = new Error(inventoryError);
                    error.code = 'OUT_OF_STOCK';
                    throw error;
                }

                const { available, sku } = getAvailableStock(product, item.color, item.size);
                if (available < item.qty) {
                    inventoryError = `There is no longer enough stock for ${product.productName}.`;
                    const error = new Error(inventoryError);
                    error.code = 'OUT_OF_STOCK';
                    throw error;
                }

                if (sku) sku.inventory.onlineSold += item.qty;
                else product.stock -= item.qty;
                await product.save({ session });
            }

            finalOrder = await new Order({
                orderId: currentAttempt.orderId,
                customerName: currentAttempt.customerName,
                email: currentAttempt.email,
                phone: currentAttempt.phone,
                address: currentAttempt.address,
                city: currentAttempt.city,
                state: currentAttempt.state,
                pincode: currentAttempt.pincode,
                products: currentAttempt.products,
                totalAmount: currentAttempt.totalAmount,
                paymentMethod: 'Razorpay',
                paymentStatus: 'Paid',
                razorpayOrderId: currentAttempt.razorpayOrderId,
                razorpayPaymentId: payment.id,
            }).save({ session });

            currentAttempt.status = 'Completed';
            currentAttempt.razorpayPaymentId = payment.id;
            await currentAttempt.save({ session });
        });
    } finally {
        await session.endSession();
    }

    return { order: finalOrder, inventoryError };
};

// Create the amount and Razorpay order on the server from current catalog prices.
router.post('/create-order', async (req, res) => {
    try {
        const razorpay = getRazorpayInstance();
        const { customer, items } = req.body;
        requireCustomerDetails(customer);

        const products = await validateAndPriceItems(items);
        const subtotal = products.reduce((sum, item) => sum + item.price * item.qty, 0);
        const shipping = subtotal > 2000 ? 0 : 150;
        const totalAmount = Number((subtotal + shipping).toFixed(2));
        const amountInPaise = Math.round(totalAmount * 100);
        if (!Number.isSafeInteger(amountInPaise) || amountInPaise <= 0) {
            return res.status(400).json({ message: 'The order total is invalid.' });
        }

        const orderId = `ORD-${Date.now()}-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;
        const razorpayOrder = await razorpay.orders.create({
            amount: amountInPaise,
            currency: 'INR',
            receipt: orderId,
        });

        await PaymentAttempt.create({
            orderId,
            razorpayOrderId: razorpayOrder.id,
            customerName: String(customer.fullName).trim(),
            email: String(customer.email).trim().toLowerCase(),
            phone: String(customer.phone).trim(),
            address: String(customer.address).trim(),
            city: String(customer.city).trim(),
            state: String(customer.state).trim(),
            pincode: String(customer.pincode).trim(),
            products,
            totalAmount,
            expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
        });

        res.status(201).json({
            id: razorpayOrder.id,
            orderId,
            amount: razorpayOrder.amount,
            currency: razorpayOrder.currency,
            key_id: process.env.RAZORPAY_KEY_ID,
        });
    } catch (error) {
        console.error('Razorpay order creation failed:', error.message);
        res.status(error.statusCode || 500).json({ message: error.statusCode ? error.message : 'Unable to start secure checkout. Please try again.' });
    }
});

// Verify the checkout signature and the payment status against Razorpay's API.
router.post('/verify', async (req, res) => {
    try {
        const razorpay = getRazorpayInstance();
        const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;
        if (!razorpay_order_id || !razorpay_payment_id || !/^[a-f0-9]{64}$/i.test(razorpay_signature || '')) {
            return res.status(400).json({ message: 'Payment verification details are incomplete.' });
        }

        const attempt = await PaymentAttempt.findOne({ razorpayOrderId: razorpay_order_id });
        if (!attempt) return res.status(404).json({ message: 'Checkout order not found.' });
        if (attempt.status === 'Completed') {
            return res.json({ message: 'Payment verified successfully', orderId: attempt.orderId });
        }
        if (attempt.status !== 'Pending') return res.status(409).json({ message: 'This payment attempt is no longer active.' });

        const expectedSignature = crypto
            .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
            .update(`${attempt.razorpayOrderId}|${razorpay_payment_id}`)
            .digest('hex');
        const expectedBuffer = Buffer.from(expectedSignature, 'hex');
        const receivedBuffer = Buffer.from(razorpay_signature, 'hex');
        if (expectedBuffer.length !== receivedBuffer.length || !crypto.timingSafeEqual(expectedBuffer, receivedBuffer)) {
            return res.status(400).json({ message: 'Payment signature did not match.' });
        }

        let payment = await razorpay.payments.fetch(razorpay_payment_id);
        const expectedAmount = Math.round(attempt.totalAmount * 100);
        if (payment.order_id !== attempt.razorpayOrderId || payment.amount !== expectedAmount || payment.currency !== 'INR') {
            return res.status(400).json({ message: 'The payment does not match this order.' });
        }

        if (payment.status === 'authorized') {
            payment = await razorpay.payments.capture(payment.id, payment.amount, payment.currency);
        }
        if (payment.status !== 'captured') {
            return res.status(409).json({ message: 'Razorpay has not confirmed a captured payment yet. Please contact support before retrying.' });
        }

        try {
            const { order } = await finalizePaidOrder(attempt, payment);
            if (!order) throw new Error('The paid order could not be saved.');
            res.json({ message: 'Payment verified successfully', orderId: order.orderId });
        } catch (error) {
            if (error.code === 'OUT_OF_STOCK') {
                try {
                    await razorpay.payments.refund(payment.id, { amount: payment.amount });
                    await PaymentAttempt.updateOne({ _id: attempt._id, status: 'Pending' }, { $set: { status: 'Failed', razorpayPaymentId: payment.id } });
                    return res.status(409).json({ message: `${error.message} A full refund has been requested.` });
                } catch (refundError) {
                    console.error('Automatic refund failed:', refundError.message);
                    return res.status(409).json({ message: 'Payment was captured, but stock could not be reserved. Please contact support for a refund.' });
                }
            }
            throw error;
        }
    } catch (error) {
        console.error('Razorpay verification failed:', error.message);
        res.status(error.statusCode || 500).json({ message: error.statusCode ? error.message : 'Unable to verify payment right now. Please contact support before retrying.' });
    }
});

module.exports = router;
