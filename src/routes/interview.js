const express = require('express');
const router = express.Router();
const {
  askQuestion,
  getQuestions,
  getTopics,
  evaluateAnswer,
  startMockSession
} = require('../controllers/interviewController');
const { protect } = require('../middleware/auth');

// All routes require auth
router.get('/topics', protect, getTopics);
router.get('/questions', protect, getQuestions);         // ?topic=arrays&count=5
router.post('/ask', protect, askQuestion);               // AI answers a question
router.post('/evaluate-answer', protect, evaluateAnswer); // AI grades user's answer
router.post('/mock-session', protect, startMockSession); // Generate full mock interview

module.exports = router;
