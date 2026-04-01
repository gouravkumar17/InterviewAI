const Interview = require('../models/Interview');
const User = require('../models/User');
const Analytics = require('../models/Analytics');
const { generateQuestions, evaluateAnswer } = require('../services/geminiService');

exports.startInterview = async (req, res) => {
  try {
    const { skill, difficulty, type, questionCount } = req.body;
    if (!skill) return res.status(400).json({ success: false, message: 'Skill is required' });

    const questions = await generateQuestions(skill, difficulty || 'medium', type || 'technical', questionCount || 5);

    const interview = await Interview.create({
      userId: req.user._id,
      skill,
      difficulty: difficulty || 'medium',
      type: type || 'technical',
      questions: questions.map(q => ({
        question: q.question,
        type: q.type || type || 'technical',
        difficulty: q.difficulty || difficulty || 'medium',
        feedback: { keywords: q.expectedKeywords || [] }
      })),
      status: 'in-progress'
    });

    res.json({ success: true, interview });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.submitAnswer = async (req, res) => {
  try {
    const { interviewId, questionIndex, answer, timeSpent } = req.body;
    const interview = await Interview.findById(interviewId);
    if (!interview) return res.status(404).json({ success: false, message: 'Interview not found' });
    if (interview.userId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    const question = interview.questions[questionIndex];
    if (!question) return res.status(404).json({ success: false, message: 'Question not found' });

    const evaluation = await evaluateAnswer(
      question.question, answer, interview.skill,
      question.feedback?.keywords || []
    );

    interview.questions[questionIndex].answer = answer;
    interview.questions[questionIndex].score = evaluation.score;
    interview.questions[questionIndex].timeSpent = timeSpent || 0;
    interview.questions[questionIndex].feedback = {
      strengths: evaluation.strengths,
      weaknesses: evaluation.weaknesses,
      improvedAnswer: evaluation.improvedAnswer,
      keywords: evaluation.keywords,
      summary: evaluation.summary
    };

    await interview.save();
    res.json({ success: true, evaluation, question: interview.questions[questionIndex] });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.completeInterview = async (req, res) => {
  try {
    const { interviewId, totalTime } = req.body;
    const interview = await Interview.findById(interviewId);
    if (!interview) return res.status(404).json({ success: false, message: 'Interview not found' });

    interview.status = 'completed';
    interview.completedAt = new Date();
    interview.totalTime = totalTime || 0;

    const answered = interview.questions.filter(q => q.score > 0);
    if (answered.length > 0) {
      interview.totalScore = answered.reduce((s, q) => s + q.score, 0);
      interview.avgScore = parseFloat((interview.totalScore / answered.length).toFixed(2));
    }

    // Determine weak/strong areas
    interview.weakAreas = answered.filter(q => q.score < 5).map(q => q.type);
    interview.strongAreas = answered.filter(q => q.score >= 7).map(q => q.type);

    await interview.save();

    // Update user stats
    const user = await User.findById(req.user._id);
    user.totalInterviews += 1;
    const allInterviews = await Interview.find({ userId: req.user._id, status: 'completed' });
    const totalAvg = allInterviews.reduce((s, i) => s + i.avgScore, 0);
    user.avgScore = parseFloat((totalAvg / allInterviews.length).toFixed(2));
    user.lastInterviewDate = new Date();

    // Streak logic
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    if (user.lastInterviewDate && user.lastInterviewDate.toDateString() === yesterday.toDateString()) {
      user.streak += 1;
    } else {
      user.streak = 1;
    }

    // Add notification
    user.notifications.push({
      message: `Interview completed! You scored ${interview.avgScore}/10 in ${interview.skill}.`,
      type: interview.avgScore >= 7 ? 'success' : 'info'
    });
    await user.save();

    // Update analytics
    await updateAnalytics(req.user._id, interview);

    res.json({ success: true, interview, avgScore: interview.avgScore });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

async function updateAnalytics(userId, interview) {
  let analytics = await Analytics.findOne({ userId });
  if (!analytics) analytics = new Analytics({ userId });

  analytics.totalInterviews += 1;
  analytics.totalQuestions += interview.questions.length;

  const allInterviews = await Interview.find({ userId, status: 'completed' });
  const totalAvg = allInterviews.reduce((s, i) => s + i.avgScore, 0);
  analytics.avgScore = parseFloat((totalAvg / allInterviews.length).toFixed(2));

  // Update skill performance
  const skillIndex = analytics.skillPerformance.findIndex(s => s.skill === interview.skill);
  if (skillIndex >= 0) {
    const sp = analytics.skillPerformance[skillIndex];
    sp.avgScore = parseFloat(((sp.avgScore * sp.attempts + interview.avgScore) / (sp.attempts + 1)).toFixed(2));
    sp.attempts += 1;
  } else {
    analytics.skillPerformance.push({ skill: interview.skill, avgScore: interview.avgScore, attempts: 1 });
  }

  // Progress data
  analytics.progressData.push({ date: new Date(), score: interview.avgScore, skill: interview.skill });
  if (analytics.progressData.length > 30) analytics.progressData = analytics.progressData.slice(-30);

  if (interview.avgScore > analytics.bestScore) analytics.bestScore = interview.avgScore;
  analytics.updatedAt = new Date();
  await analytics.save();
}

exports.getHistory = async (req, res) => {
  try {
    const { page = 1, limit = 10, skill } = req.query;
    const query = { userId: req.user._id, status: 'completed' };
    if (skill) query.skill = skill;

    const interviews = await Interview.find(query)
      .sort({ date: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Interview.countDocuments(query);
    res.json({ success: true, interviews, total, pages: Math.ceil(total / limit) });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.getInterviewById = async (req, res) => {
  try {
    const interview = await Interview.findById(req.params.id);
    if (!interview) return res.status(404).json({ success: false, message: 'Not found' });
    if (interview.userId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }
    res.json({ success: true, interview });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
