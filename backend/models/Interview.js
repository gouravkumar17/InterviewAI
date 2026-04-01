const mongoose = require('mongoose');

const questionSchema = new mongoose.Schema({
  question: { type: String, required: true },
  answer: { type: String, default: '' },
  score: { type: Number, default: 0, min: 0, max: 10 },
  feedback: {
    strengths: [String],
    weaknesses: [String],
    improvedAnswer: { type: String, default: '' },
    keywords: [String],
    summary: { type: String, default: '' }
  },
  type: { type: String, enum: ['technical', 'hr', 'behavioral', 'dsa'], default: 'technical' },
  difficulty: { type: String, enum: ['easy', 'medium', 'hard'], default: 'medium' },
  timeSpent: { type: Number, default: 0 }
});

const interviewSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  skill: { type: String, required: true },
  difficulty: { type: String, enum: ['easy', 'medium', 'hard'], default: 'medium' },
  type: { type: String, enum: ['technical', 'hr', 'behavioral', 'dsa', 'mixed'], default: 'technical' },
  mode: { type: String, enum: ['standard', 'chat'], default: 'standard' },
  questions: [questionSchema],
  totalScore: { type: Number, default: 0 },
  avgScore: { type: Number, default: 0 },
  totalTime: { type: Number, default: 0 },
  status: { type: String, enum: ['in-progress', 'completed', 'abandoned'], default: 'in-progress' },
  weakAreas: [String],
  strongAreas: [String],
  date: { type: Date, default: Date.now },
  completedAt: { type: Date, default: null }
});

interviewSchema.pre('save', function (next) {
  if (this.questions && this.questions.length > 0) {
    const answered = this.questions.filter(q => q.score > 0);
    if (answered.length > 0) {
      this.totalScore = answered.reduce((sum, q) => sum + q.score, 0);
      this.avgScore = parseFloat((this.totalScore / answered.length).toFixed(2));
    }
  }
  next();
});

module.exports = mongoose.model('Interview', interviewSchema);
