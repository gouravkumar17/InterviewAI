const { generateQuestions, evaluateAnswer, generateChatResponse } = require('../services/geminiService');
const Interview = require('../models/Interview');

exports.generateQuestion = async (req, res) => {
  try {
    const { skill, difficulty, type, count } = req.body;
    if (!skill) return res.status(400).json({ success: false, message: 'Skill required' });
    const questions = await generateQuestions(skill, difficulty || 'medium', type || 'technical', count || 5);
    res.json({ success: true, questions });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.evaluateAnswer = async (req, res) => {
  try {
    const { question, answer, skill } = req.body;
    if (!question || !answer) return res.status(400).json({ success: false, message: 'Question and answer required' });
    const evaluation = await evaluateAnswer(question, answer, skill || 'General');
    res.json({ success: true, evaluation });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.chatMessage = async (req, res) => {
  try {
    const { interviewId, message, conversationHistory } = req.body;
    
    const interview = await Interview.findById(interviewId);
    if (!interview) return res.status(404).json({ success: false, message: 'Interview not found' });

    const aiResponse = await generateChatResponse(
      conversationHistory || [],
      interview.skill,
      interview.difficulty
    );

    res.json({ success: true, response: aiResponse });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
