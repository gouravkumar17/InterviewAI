const User = require('../models/User');
const Interview = require('../models/Interview');
const Analytics = require('../models/Analytics');

exports.getUsers = async (req, res) => {
  try {
    const { page = 1, limit = 20 } = req.query;
    const users = await User.find({}).select('-password').sort({ createdAt: -1 })
      .limit(limit * 1).skip((page - 1) * limit);
    const total = await User.countDocuments();
    res.json({ success: true, users, total });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.getStats = async (req, res) => {
  try {
    const totalUsers = await User.countDocuments();
    const totalInterviews = await Interview.countDocuments({ status: 'completed' });
    const recentUsers = await User.find({}).select('-password').sort({ createdAt: -1 }).limit(5);
    const recentInterviews = await Interview.find({ status: 'completed' }).sort({ date: -1 }).limit(5)
      .populate('userId', 'name email');

    res.json({ success: true, stats: { totalUsers, totalInterviews }, recentUsers, recentInterviews });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.deleteUser = async (req, res) => {
  try {
    await User.findByIdAndDelete(req.params.id);
    await Interview.deleteMany({ userId: req.params.id });
    await Analytics.deleteOne({ userId: req.params.id });
    res.json({ success: true, message: 'User deleted' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
