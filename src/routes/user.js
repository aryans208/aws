const express = require('express');
const router = express.Router();
const User = require('../models/User');
const { protect } = require('../middleware/auth');

// GET /api/user/profile
router.get('/profile', protect, async (req, res) => {
  try {
    res.json({ user: req.user });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// PATCH /api/user/profile — update onboarding, preferences
router.patch('/profile', protect, async (req, res) => {
  try {
    const allowed = ['level', 'goals', 'dailyTimeMinutes', 'preferredLanguage', 'darkMode', 'onboardingComplete'];
    const updates = {};
    allowed.forEach(field => {
      if (req.body[field] !== undefined) updates[field] = req.body[field];
    });

    const user = await User.findByIdAndUpdate(req.user._id, updates, { new: true });
    res.json({ user });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// POST /api/user/refill-hearts
router.post('/refill-hearts', protect, async (req, res) => {
  try {
    await User.findByIdAndUpdate(req.user._id, { hearts: 5 });
    res.json({ message: 'Hearts refilled!', hearts: 5 });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
