const mongoose = require('mongoose');
const dotenv = require('dotenv');
dotenv.config();
const Product = require('./models/Product');

mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/fashion_flair');

async function test() {
    try {
        const product = await Product.findOne({ productName: 'Puma Track' });
        if (!product) return console.log('Product not found');
        
        let sku = product.skus.find(s => s.color === 'White' && s.size === 'S');
        const quantity = 24;
        
        if (sku) {
            sku.inventory.totalAdded += Number(quantity);
        } else {
            const skuString = `${product.productName.replace(/\s+/g, '-').toUpperCase()}-WHITE-S`;
            product.skus.push({
                skuString,
                color: 'White',
                size: 'S',
                inventory: {
                    totalAdded: Number(quantity),
                    onlineSold: 0,
                    offlineSold: 0
                }
            });
        }
        
        await product.save();
        console.log('SUCCESS');
    } catch(err) {
        console.error('ERROR:', err);
    } finally {
        mongoose.disconnect();
    }
}
test();
