const express = require('express');
const router = express.Router();
const { cloudinary, uploadProduct, uploadAvatar } = require('../config/cloudinary');
const { protect, adminOnly } = require('../middleware/authMiddleware');

// Upload single product image (Admin only)
router.post('/product-image', protect, adminOnly, uploadProduct.single('image'), async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ message: 'No image file provided' });
    res.json({
      url: req.file.path,
      public_id: req.file.filename,
      message: 'Image uploaded successfully'
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Upload multiple product images (Admin only) - max 5
router.post('/product-images', protect, adminOnly, uploadProduct.array('images', 5), async (req, res) => {
  try {
    if (!req.files || req.files.length === 0) return res.status(400).json({ message: 'No images provided' });
    const urls = req.files.map(file => ({ url: file.path, public_id: file.filename }));
    res.json({ images: urls, message: `${urls.length} images uploaded successfully` });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Upload user avatar
router.post('/avatar', protect, uploadAvatar.single('avatar'), async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ message: 'No image file provided' });
    
    // Update user avatar in DB
    const User = require('../models/User');
    await User.findByIdAndUpdate(req.user._id, { avatar: req.file.path });
    
    res.json({
      url: req.file.path,
      public_id: req.file.filename,
      message: 'Avatar uploaded successfully'
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Delete image from Cloudinary (Admin only)
router.delete('/image', protect, adminOnly, async (req, res) => {
  try {
    const { public_id } = req.body;
    if (!public_id) return res.status(400).json({ message: 'public_id required' });
    await cloudinary.uploader.destroy(public_id);
    res.json({ message: 'Image deleted from Cloudinary' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
