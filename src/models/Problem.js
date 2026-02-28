const mongoose = require('mongoose');

const problemSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: { type: String, required: true },
  type: {
    type: String,
    enum: ['parsons', 'debug', 'thinking', 'mcq', 'fill_blank', 'predict_output'],
    required: true
  },
  topic: {
    type: String,
    enum: ['arrays', 'strings', 'loops', 'functions', 'recursion', 'sorting',
           'searching', 'hashing', 'trees', 'graphs', 'dp', 'two_pointers',
           'sliding_window', 'basics'],
    required: true
  },
  language: {
    type: String,
    enum: ['python', 'javascript', 'java'],
    default: 'python'
  },
  difficulty: {
    type: String,
    enum: ['easy', 'medium', 'hard'],
    default: 'easy'
  },

  // Flexible content for different problem types
  content: {
    // For MCQ
    question: String,
    options: [String],
    correctOption: Number,

    // For Parsons (drag-and-drop)
    lines: [String],         // Shuffled lines
    correctOrder: [Number],  // Correct indices
    indentation: [Number],   // Required indent levels

    // For Debug Hunter
    buggyCode: String,
    bugLine: Number,
    bugDescription: String,
    fixedCode: String,

    // For Thinking Lock
    approaches: [String],    // e.g. ['Brute Force', 'Two Pointers', 'Hash Map']
    correctApproach: String,
    sampleCode: String,

    // For fill blank / predict output
    codeSnippet: String,
    expectedOutput: String,
  },

  solution: mongoose.Schema.Types.Mixed,
  hints: [String],
  explanation: String,
  realWorldContext: String,  // Where is this used in real apps?
  xpReward: { type: Number, default: 10 },
  timeLimit: { type: Number, default: 120 }, // seconds
  isAIGenerated: { type: Boolean, default: false },
}, {
  timestamps: true
});

module.exports = mongoose.model('Problem', problemSchema);
