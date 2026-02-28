// routes/thinking.js
const express = require('express');
const router = express.Router();
const { evaluateThinking } = require('../controllers/thinkingController');
const { protect } = require('../middleware/auth');

router.post('/evaluate', protect, evaluateThinking);

module.exports = router;
