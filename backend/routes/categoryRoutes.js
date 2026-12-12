const express = require('express');
const router = express.Router();

const categories = [
  { name: 'Mobiles', icon: '📱', slug: 'Mobiles', color: '#FF6B6B' },
  { name: 'Laptops', icon: '💻', slug: 'Laptops', color: '#4ECDC4' },
  { name: 'TVs', icon: '📺', slug: 'TVs', color: '#45B7D1' },
  { name: 'Audio', icon: '🎧', slug: 'Audio', color: '#96CEB4' },
  { name: 'Cameras', icon: '📷', slug: 'Cameras', color: '#FFEAA7' },
  { name: 'Tablets', icon: '📟', slug: 'Tablets', color: '#DDA0DD' },
  { name: 'Gaming', icon: '🎮', slug: 'Gaming', color: '#98D8C8' },
  { name: 'Accessories', icon: '🔌', slug: 'Accessories', color: '#F7DC6F' }
];

router.get('/', (req, res) => res.json(categories));

module.exports = router;
