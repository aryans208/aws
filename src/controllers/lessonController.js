const Lesson = require('../models/Lesson');
const User = require('../models/User');

// GET /api/lessons/next — AI recommends next lesson based on user profile
const getNextLesson = async (req, res) => {
  try {
    const user = req.user;
    const completedIds = user.completedLessons || [];

    // Find lessons not yet completed at user's level
    const nextLesson = await Lesson.findOne({
      _id: { $nin: completedIds },
      level: user.level
    }).sort({ order: 1 }).populate('problems');

    if (!nextLesson) {
      return res.json({ message: 'All lessons for your level completed! 🎉', nextLesson: null });
    }

    res.json({ nextLesson });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// GET /api/lessons
const getAllLessons = async (req, res) => {
  try {
    const { level, topic } = req.query;
    const filter = {};
    if (level) filter.level = level;
    if (topic) filter.topic = topic;

    const lessons = await Lesson.find(filter).sort({ order: 1 });
    res.json({ lessons });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// GET /api/lessons/:id
const getLesson = async (req, res) => {
  try {
    const lesson = await Lesson.findById(req.params.id).populate('problems');
    if (!lesson) return res.status(404).json({ error: 'Lesson not found' });
    res.json({ lesson });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// POST /api/lessons/:id/complete
const completeLesson = async (req, res) => {
  try {
    const lesson = await Lesson.findById(req.params.id);
    if (!lesson) return res.status(404).json({ error: 'Lesson not found' });

    const user = await User.findByIdAndUpdate(
      req.user._id,
      {
        $addToSet: { completedLessons: lesson._id },
        $inc: { totalXP: lesson.xpReward, weeklyXP: lesson.xpReward }
      },
      { new: true }
    );

    res.json({
      message: '🎉 Lesson complete!',
      xpEarned: lesson.xpReward,
      totalXP: user.totalXP
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

module.exports = { getNextLesson, getAllLessons, getLesson, completeLesson };
