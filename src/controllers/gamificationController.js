const User = require('../models/User');
const Progress = require('../models/Progress');

// GET /api/gamification/leaderboard
const getLeaderboard = async (req, res) => {
  try {
    const { league = 'bronze', period = 'weekly' } = req.query;

    const xpField = period === 'weekly' ? 'weeklyXP' : 'totalXP';

    const users = await User.find({ league })
      .sort({ [xpField]: -1 })
      .limit(50)
      .select('username totalXP weeklyXP streak league badges');

    const leaderboard = users.map((user, index) => ({
      rank: index + 1,
      username: user.username,
      xp: period === 'weekly' ? user.weeklyXP : user.totalXP,
      streak: user.streak,
      league: user.league,
      badges: user.badges.slice(0, 3)  // Top 3 badges for display
    }));

    res.json({ leaderboard, period, league });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// GET /api/gamification/my-stats
const getMyStats = async (req, res) => {
  try {
    const userId = req.user._id;

    const completedProblems = await Progress.countDocuments({ userId, completed: true });
    const totalAttempts = await Progress.countDocuments({ userId });

    // Count mistakes by type for weak area detection
    const progressDocs = await Progress.find({ userId });
    const mistakeTopics = {};
    progressDocs.forEach(p => {
      p.mistakes.forEach(m => {
        mistakeTopics[m.type] = (mistakeTopics[m.type] || 0) + 1;
      });
    });

    res.json({
      totalXP: req.user.totalXP,
      weeklyXP: req.user.weeklyXP,
      streak: req.user.streak,
      hearts: req.user.hearts,
      league: req.user.league,
      badges: req.user.badges,
      completedProblems,
      totalAttempts,
      accuracy: totalAttempts > 0 ? Math.round((completedProblems / totalAttempts) * 100) : 0,
      weakAreas: req.user.weakAreas,
      strongAreas: req.user.strongAreas
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// POST /api/gamification/award-badge
const awardBadge = async (req, res) => {
  try {
    const { badge } = req.body;
    const validBadges = ['Logic Master', 'Edge Case Hunter', 'Efficient Thinker', 'Debug Pro', 'Speed Coder', 'Streak Champion'];

    if (!validBadges.includes(badge)) {
      return res.status(400).json({ error: 'Invalid badge' });
    }

    const user = await User.findByIdAndUpdate(
      req.user._id,
      { $addToSet: { badges: badge } },
      { new: true }
    );

    res.json({ message: `🏆 Badge earned: ${badge}!`, badges: user.badges });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// POST /api/gamification/update-league
// Auto-promote/demote based on weeklyXP
const updateLeague = async (req, res) => {
  try {
    const user = req.user;
    let newLeague = user.league;

    if (user.weeklyXP >= 500) newLeague = 'gold';
    else if (user.weeklyXP >= 200) newLeague = 'silver';
    else newLeague = 'bronze';

    if (newLeague !== user.league) {
      await User.findByIdAndUpdate(user._id, { league: newLeague });
      return res.json({ promoted: true, newLeague, message: `🎉 Promoted to ${newLeague}!` });
    }

    res.json({ promoted: false, league: user.league });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

module.exports = { getLeaderboard, getMyStats, awardBadge, updateLeague };
