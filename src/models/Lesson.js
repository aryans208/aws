const mongoose = require('mongoose');

const lessonSchema = new mongoose.Schema({
  title: { type: String, required: true },
  topic: { type: String, required: true },
  language: {
    type: String,
    enum: ['python', 'javascript', 'java'],
    default: 'python'
  },
  order: { type: Number, required: true }, // Lesson sequence
  level: {
    type: String,
    enum: ['beginner', 'intermediate', 'advanced'],
    default: 'beginner'
  },
  description: String,
  explanation: String,  // AI-generated or pre-written concept explanation
  examples: [String],
  analogy: String,      // Real-world analogy for the concept
  realWorldUsage: String,
  problems: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Problem'
  }],
  prerequisites: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Lesson'
  }],
  xpReward: { type: Number, default: 50 },
  estimatedMinutes: { type: Number, default: 15 },
}, {
  timestamps: true
});

module.exports = mongoose.model('Lesson', lessonSchema);
