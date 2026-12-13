const mongoose = require('mongoose');

const paymentAttemptSchema = mongoose.Schema(
    {
        orderId: { type: String, required: true, unique: true },
        razorpayOrderId: { type: String, required: true, unique: true },
        razorpayPaymentId: { type: String },
        customerName: { type: String, required: true },
        email: { type: String, required: true },
        phone: { type: String, required: true },
        address: { type: String, required: true },
        city: { type: String, required: true },
        state: { type: String, required: true },
        pincode: { type: String, required: true },
        products: [
            {
                product: { type: mongoose.Schema.Types.ObjectId, required: true, ref: 'Product' },
                name: { type: String, required: true },
                qty: { type: Number, required: true },
                image: { type: String, required: true },
                price: { type: Number, required: true },
                size: { type: String },
                color: { type: String },
            },
        ],
        totalAmount: { type: Number, required: true },
        status: { type: String, enum: ['Pending', 'Completed', 'Failed'], default: 'Pending' },
        expiresAt: { type: Date, required: true },
    },
    { timestamps: true }
);

paymentAttemptSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

module.exports = mongoose.model('PaymentAttempt', paymentAttemptSchema);
