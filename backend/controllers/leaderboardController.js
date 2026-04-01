const User = require('../models/User');
const Analytics = require('../models/Analytics');

exports.getLeaderboard = async (req, res) => {
  try {
    const analytics = await Analytics.find({})
      .populate('userId', 'name email skills avatar')
      .sort({ avgScore: -1, totalInterviews: -1 })
      .limit(20);

    const leaderboard = analytics
      .filter(a => a.userId && a.totalInterviews > 0)
      .map((a, i) => ({
        rank: i + 1,
        user: a.userId,
        avgScore: a.avgScore,
        totalInterviews: a.totalInterviews,
        bestScore: a.bestScore,
        streak: a.userId.streak || 0
      }));

    res.json({ success: true, leaderboard });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
