const express = require('express');
const router = express.Router();
const { getLeaderboard, getMyStats, awardBadge, updateLeague } = require('../controllers/gamificationController');
const { protect } = require('../middleware/auth');

router.get('/leaderboard', protect, getLeaderboard);
router.get('/my-stats', protect, getMyStats);
router.post('/award-badge', protect, awardBadge);
router.post('/update-league', protect, updateLeague);

module.exports = router;
