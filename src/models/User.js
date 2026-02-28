const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  username: {
    type: String,
    required: true,
    unique: true,
    trim: true,
    minlength: 3,
    maxlength: 30
  },
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true
  },
  password: {
    type: String,
    required: true,
    minlength: 6,
    select: false
  },
  level: {
    type: String,
    enum: ['beginner', 'intermediate', 'advanced'],
    default: 'beginner'
  },
  goals: { type: String, default: '' },
  dailyTimeMinutes: { type: Number, default: 30 },
  preferredLanguage: {
    type: String,
    enum: ['python', 'javascript', 'java'],
    default: 'python'
  },
  darkMode: { type: Boolean, default: true },

  // Gamification
  totalXP: { type: Number, default: 0 },
  weeklyXP: { type: Number, default: 0 },
  streak: { type: Number, default: 0 },
  hearts: { type: Number, default: 5, max: 5 },
  league: {
    type: String,
    enum: ['bronze', 'silver', 'gold'],
    default: 'bronze'
  },
  badges: [{ type: String }],

  // Learning profile
  weakAreas: [{ type: String }],
  strongAreas: [{ type: String }],
  completedLessons: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Lesson' }],
  lastActiveDate: { type: Date, default: Date.now },
  onboardingComplete: { type: Boolean, default: false },
}, {
  timestamps: true
});

// Hash password before saving
userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 12);
  next();
});

// Compare passwords
userSchema.methods.comparePassword = async function (candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

// Update streak
userSchema.methods.updateStreak = function () {
  const today = new Date();
  const lastActive = new Date(this.lastActiveDate);
  const diffDays = Math.floor((today - lastActive) / (1000 * 60 * 60 * 24));

  if (diffDays === 1) {
    this.streak += 1;
  } else if (diffDays > 1) {
    this.streak = 1;
  }
  this.lastActiveDate = today;
};

module.exports = mongoose.model('User', userSchema);
