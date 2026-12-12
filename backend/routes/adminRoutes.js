const express = require('express');
const router = express.Router();
const User = require('../models/User');
const Product = require('../models/Product');
const Order = require('../models/Order');
const { protect, adminOnly } = require('../middleware/authMiddleware');

// Dashboard stats
router.get('/dashboard', protect, adminOnly, async (req, res) => {
  try {
    const totalUsers = await User.countDocuments({ role: 'user' });
    const totalProducts = await Product.countDocuments();
    const totalOrders = await Order.countDocuments();
    const orders = await Order.find();
    const totalRevenue = orders.filter(o => o.paymentStatus === 'Paid').reduce((sum, o) => sum + o.totalAmount, 0);
    const pendingOrders = await Order.countDocuments({ orderStatus: 'Processing' });
    const recentOrders = await Order.find().sort({ createdAt: -1 }).limit(5).populate('user', 'name email');
    const lowStockProducts = await Product.find({ stock: { $lt: 5 } }).limit(5);

    // Monthly revenue (last 6 months)
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);
    const monthlyOrders = await Order.find({ createdAt: { $gte: sixMonthsAgo }, paymentStatus: 'Paid' });
    
    const monthlyRevenue = {};
    monthlyOrders.forEach(order => {
      const month = order.createdAt.toLocaleString('default', { month: 'short' });
      monthlyRevenue[month] = (monthlyRevenue[month] || 0) + order.totalAmount;
    });

    res.json({ totalUsers, totalProducts, totalOrders, totalRevenue, pendingOrders, recentOrders, lowStockProducts, monthlyRevenue });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get all users
router.get('/users', protect, adminOnly, async (req, res) => {
  try {
    const users = await User.find().select('-password').sort({ createdAt: -1 });
    res.json(users);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Delete user
router.delete('/users/:id', protect, adminOnly, async (req, res) => {
  try {
    await User.findByIdAndDelete(req.params.id);
    res.json({ message: 'User deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Seed sample products
router.post('/seed', protect, adminOnly, async (req, res) => {
  try {
    const sampleProducts = [
      { name: 'iPhone 15 Pro Max', description: 'Apple flagship smartphone with A17 Pro chip, titanium design, and ProCamera system.', price: 134900, originalPrice: 149900, category: 'Mobiles', brand: 'Apple', images: ['https://images.unsplash.com/photo-1695048133142-1a20484d2569?w=400'], stock: 25, rating: 4.8, numReviews: 234, isFeatured: true, isNewArrival: true, discount: 10, features: ['A17 Pro Chip', '48MP ProCamera', 'Titanium Design', '5G Ready'], specifications: new Map([['Display', '6.7" Super Retina XDR'], ['Battery', '4422 mAh'], ['Storage', '256GB']]) },
      { name: 'Samsung Galaxy S24 Ultra', description: 'Samsung\'s most advanced phone with built-in S Pen and 200MP camera.', price: 124999, originalPrice: 134999, category: 'Mobiles', brand: 'Samsung', images: ['https://images.unsplash.com/photo-1610945265064-0e34e5519bbf?w=400'], stock: 18, rating: 4.7, numReviews: 189, isFeatured: true, discount: 7, features: ['200MP Camera', 'S Pen Included', 'Snapdragon 8 Gen 3', '5000mAh Battery'] },
      { name: 'MacBook Pro 14" M3', description: 'Professional laptop with Apple M3 chip for extraordinary performance.', price: 199900, originalPrice: 219900, category: 'Laptops', brand: 'Apple', images: ['https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=400'], stock: 12, rating: 4.9, numReviews: 156, isFeatured: true, isNewArrival: true, discount: 9, features: ['M3 Chip', '18GB RAM', '1TB SSD', 'Liquid Retina XDR Display'] },
      { name: 'Dell XPS 15', description: 'Premium Windows laptop with OLED display and Intel Core i9.', price: 159990, originalPrice: 174990, category: 'Laptops', brand: 'Dell', images: ['https://images.unsplash.com/photo-1593642632559-0c6d3fc62b89?w=400'], stock: 8, rating: 4.6, numReviews: 98, discount: 8, features: ['Intel Core i9', 'OLED Display', '32GB RAM', 'NVIDIA RTX 4070'] },
      { name: 'Sony Bravia XR 65" 4K OLED', description: 'Stunning OLED TV with Cognitive Processor XR for incredible picture quality.', price: 249900, originalPrice: 299900, category: 'TVs', brand: 'Sony', images: ['https://images.unsplash.com/photo-1593359677879-a4bb92f829d1?w=400'], stock: 6, rating: 4.8, numReviews: 67, isFeatured: true, discount: 16, features: ['4K OLED Display', 'Cognitive Processor XR', 'Google TV', 'Dolby Vision'] },
      { name: 'Sony WH-1000XM5', description: 'Industry-leading noise canceling headphones with exceptional sound quality.', price: 29990, originalPrice: 34990, category: 'Audio', brand: 'Sony', images: ['https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400'], stock: 35, rating: 4.7, numReviews: 312, isFeatured: true, discount: 14, features: ['ANC Technology', '30hr Battery', 'Multipoint Connect', 'Hi-Res Audio'] },
      { name: 'Canon EOS R6 Mark II', description: 'Full-frame mirrorless camera with 40fps shooting and advanced AF system.', price: 229990, originalPrice: 249990, category: 'Cameras', brand: 'Canon', images: ['https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=400'], stock: 9, rating: 4.8, numReviews: 45, isNewArrival: true, discount: 8, features: ['40fps Shooting', 'Full-Frame Sensor', '4K60p Video', 'Dual Card Slots'] },
      { name: 'iPad Pro 12.9" M2', description: 'The ultimate iPad with M2 chip, mini-LED display and Apple Pencil support.', price: 112900, originalPrice: 124900, category: 'Tablets', brand: 'Apple', images: ['https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?w=400'], stock: 20, rating: 4.8, numReviews: 178, isFeatured: true, discount: 10, features: ['M2 Chip', 'Mini-LED Display', 'Apple Pencil 2 Support', 'Thunderbolt 4'] },
      { name: 'PS5 DualSense Controller', description: 'Next-gen controller with haptic feedback and adaptive triggers.', price: 6990, originalPrice: 7990, category: 'Gaming', brand: 'Sony', images: ['https://images.unsplash.com/photo-1606813907291-d86efa9b94db?w=400'], stock: 45, rating: 4.6, numReviews: 423, isNewArrival: true, discount: 12, features: ['Haptic Feedback', 'Adaptive Triggers', 'Built-in Mic', 'USB-C Charging'] },
      { name: 'Apple Watch Series 9', description: 'Most advanced Apple Watch with new S9 chip and Double Tap gesture.', price: 41900, originalPrice: 45900, category: 'Accessories', brand: 'Apple', images: ['https://images.unsplash.com/photo-1546868871-7041f2a55e12?w=400'], stock: 30, rating: 4.7, numReviews: 267, isFeatured: true, isNewArrival: true, discount: 8, features: ['S9 Chip', 'Always-On Display', 'Double Tap', 'Health Sensors'] },
      { name: 'Samsung Galaxy Tab S9+', description: 'Premium Android tablet with Dynamic AMOLED display and S Pen.', price: 84999, originalPrice: 94999, category: 'Tablets', brand: 'Samsung', images: ['https://images.unsplash.com/photo-1561154464-82e9adf32764?w=400'], stock: 15, rating: 4.6, numReviews: 134, discount: 10, features: ['Dynamic AMOLED 2X', 'Snapdragon 8 Gen 2', 'S Pen Included', '12GB RAM'] },
      { name: 'Bose QuietComfort Earbuds II', description: 'True wireless earbuds with world-class noise cancellation and premium sound.', price: 26900, originalPrice: 29900, category: 'Audio', brand: 'Bose', images: ['https://images.unsplash.com/photo-1590658268037-6bf12165a8df?w=400'], stock: 28, rating: 4.6, numReviews: 198, isNewArrival: true, discount: 10, features: ['CustomTune Technology', '6hr Battery', 'IPX4 Water Resistant', 'Touch Controls'] }
    ];

    await Product.deleteMany({});
    await Product.insertMany(sampleProducts);
    res.json({ message: `${sampleProducts.length} products seeded successfully` });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
