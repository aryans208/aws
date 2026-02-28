const mongoose = require('mongoose');

const progressSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  problemId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Problem',
    required: true
  },
  attempts: { type: Number, default: 0 },
  completed: { type: Boolean, default: false },
  bestScore: { type: Number, default: 0 },
  timeSpent: { type: Number, default: 0 }, // seconds
  approaches: [String], // Thinking patterns used
  mistakes: [{
    type: { type: String },
    description: String,
    timestamp: { type: Date, default: Date.now }
  }],
  thinkingEvaluations: [{
    approach: String,
    reasoning: String,
    aiScore: Number,
    aiFeedback: String,
    passed: Boolean,
    timestamp: { type: Date, default: Date.now }
  }],
  xpEarned: { type: Number, default: 0 },
}, {
  timestamps: true
});

// Compound index to quickly find user+problem progress
progressSchema.index({ userId: 1, problemId: 1 }, { unique: true });

module.exports = mongoose.model('Progress', progressSchema);
