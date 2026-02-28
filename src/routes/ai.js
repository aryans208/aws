const express = require('express');
const router = express.Router();
const { explainConcept, analyzeCode, getMistakeFeedback, generateLearningPath } = require('../controllers/aiController');
const { protect } = require('../middleware/auth');

router.post('/explain', protect, explainConcept);
router.post('/analyze-code', protect, analyzeCode);
router.post('/feedback', protect, getMistakeFeedback);
router.post('/learning-path', protect, generateLearningPath);

module.exports = router;
