const express = require('express');
const router = express.Router();
const { getNextLesson, getAllLessons, getLesson, completeLesson } = require('../controllers/lessonController');
const { protect } = require('../middleware/auth');

router.get('/next', protect, getNextLesson);
router.get('/', protect, getAllLessons);
router.get('/:id', protect, getLesson);
router.post('/:id/complete', protect, completeLesson);

module.exports = router;
