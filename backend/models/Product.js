const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
  name: { type: String, required: true },
  description: { type: String, required: true },
  price: { type: Number, required: true },
  originalPrice: { type: Number },
  category: { type: String, required: true, enum: ['Mobiles', 'Laptops', 'TVs', 'Audio', 'Cameras', 'Accessories', 'Tablets', 'Gaming'] },
  brand: { type: String, required: true },
  images: [{ type: String }],
  stock: { type: Number, default: 0 },
  rating: { type: Number, default: 0 },
  numReviews: { type: Number, default: 0 },
  features: [{ type: String }],
  specifications: { type: Map, of: String },
  isFeatured: { type: Boolean, default: false },
  isNewArrival: { type: Boolean, default: false },
  discount: { type: Number, default: 0 },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Product', productSchema);
