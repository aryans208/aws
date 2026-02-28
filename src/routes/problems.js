const express = require('express');
const router = express.Router();
const { getProblems, getProblem, submitAnswer, generateProblem } = require('../controllers/problemController');
const { protect } = require('../middleware/auth');

router.get('/', protect, getProblems);
router.get('/:id', protect, getProblem);
router.post('/:id/submit', protect, submitAnswer);
router.post('/generate', protect, generateProblem);

module.exports = router;
