const jwt = require('jsonwebtoken');
const User = require('../models/User');

const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d'
  });
};

// POST /api/auth/register
const register = async (req, res) => {
  try {
    const { username, email, password, level, goals, dailyTimeMinutes, preferredLanguage } = req.body;

    const existingUser = await User.findOne({ $or: [{ email }, { username }] });
    if (existingUser) {
      return res.status(400).json({ error: 'Username or email already exists' });
    }

    const user = await User.create({
      username,
      email,
      password,
      level: level || 'beginner',
      goals,
      dailyTimeMinutes,
      preferredLanguage
    });

    const token = generateToken(user._id);

    res.status(201).json({
      token,
      user: {
        id: user._id,
        username: user.username,
        email: user.email,
        level: user.level,
        totalXP: user.totalXP,
        streak: user.streak,
        hearts: user.hearts,
        league: user.league,
        badges: user.badges,
        onboardingComplete: user.onboardingComplete
      }
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// POST /api/auth/login
const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email }).select('+password');
    if (!user || !(await user.comparePassword(password))) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    // Update streak on login
    user.updateStreak();
    await user.save();

    const token = generateToken(user._id);

    res.json({
      token,
      user: {
        id: user._id,
        username: user.username,
        email: user.email,
        level: user.level,
        totalXP: user.totalXP,
        weeklyXP: user.weeklyXP,
        streak: user.streak,
        hearts: user.hearts,
        league: user.league,
        badges: user.badges,
        weakAreas: user.weakAreas,
        strongAreas: user.strongAreas,
        onboardingComplete: user.onboardingComplete
      }
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// GET /api/auth/me
const getMe = async (req, res) => {
  res.json({ user: req.user });
};

module.exports = { register, login, getMe };
