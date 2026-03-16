const mongoose = require('mongoose');

const productSchema = mongoose.Schema(
    {
        productId: {
            type: String,
            required: true,
            unique: true,
        },
        productName: {
            type: String,
            required: true,
        },
        category: {
            type: String,
            required: true,
            enum: ['shirts', 't-shirts', 'pants', 'tracks'],
        },
        description: {
            type: String,
            required: true,
        },
        price: {
            type: Number,
            required: true,
        },
        colors: [
            {
                type: String,
            },
        ],
        sizes: [
            {
                type: String,
            },
        ],
        images: [
            {
                type: String, // URL/path of images (legacy fallback)
            },
        ],
        variants: [
            {
                color: {
                    type: String,
                    required: true
                },
                images: [
                    {
                        type: String, // URL/path of images for this specific color variant
                    }
                ]
            }
        ],
        skus: [
            {
                skuString: { type: String }, // e.g. "US-POLO-BLACK-M"
                color: { type: String, required: true },
                size: { type: String, required: true },
                inventory: {
                    totalAdded: { type: Number, default: 0 },
                    onlineSold: { type: Number, default: 0 },
                    offlineSold: { type: Number, default: 0 }
                }
            }
        ],
        stock: {
            type: Number,
            required: true,
            default: 0,
        },
    },
    {
        timestamps: true,
    }
);

const Product = mongoose.model('Product', productSchema);

module.exports = Product;
