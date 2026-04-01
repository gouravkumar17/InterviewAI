const mongoose = require('mongoose');

const analyticsSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
  avgScore: { type: Number, default: 0 },
  totalInterviews: { type: Number, default: 0 },
  totalQuestions: { type: Number, default: 0 },
  weakAreas: [{ topic: String, score: Number }],
  strongAreas: [{ topic: String, score: Number }],
  skillPerformance: [
    {
      skill: String,
      avgScore: Number,
      attempts: Number
    }
  ],
  progressData: [
    {
      date: { type: Date, default: Date.now },
      score: Number,
      skill: String
    }
  ],
  streak: { type: Number, default: 0 },
  bestScore: { type: Number, default: 0 },
  updatedAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Analytics', analyticsSchema);
