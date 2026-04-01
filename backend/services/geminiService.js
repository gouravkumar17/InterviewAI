const { GoogleGenerativeAI } = require('@google/generative-ai');

// Works with @google/generative-ai v0.21+ and latest
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

const getModel = () => genAI.getGenerativeModel({ model: 'gemini-2.0-flash-exp' });

const generateQuestions = async (skill, difficulty, type, count = 5) => {
  try {
    const model = getModel();
    const prompt = `You are an expert technical interviewer. Generate exactly ${count} interview questions for:
- Skill/Topic: ${skill}
- Difficulty: ${difficulty}  
- Type: ${type}



Return ONLY a valid JSON array. No markdown. No backticks. No explanation. Just the JSON:
[{"question":"...","type":"${type}","difficulty":"${difficulty}","expectedKeywords":["kw1","kw2"]}]`;

    const result = await model.generateContent(prompt);
    const text = result.response.text().trim()
      .replace(/```json/g, '').replace(/```/g, '').trim();
    const parsed = JSON.parse(text);
    return Array.isArray(parsed) ? parsed : [];
  } catch (err) {
    console.error('❌ Gemini generateQuestions error:', err.message);
    return Array.from({ length: count }, (_, i) => ({
      question: `Question ${i + 1}: Explain a core concept of ${skill}.`,
      type, difficulty, expectedKeywords: [skill.toLowerCase()]
    }));
  }
};

const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms));
const evaluateAnswer = async (question, answer, skill, expectedKeywords = []) => {
  if (!answer || answer.trim().length < 3) {
    return { score: 0, strengths: [], weaknesses: ['No answer provided'], improvedAnswer: '', keywords: [], summary: 'No answer submitted.' };
  }
  try {
    const model = getModel();
    const prompt = `Evaluate this interview answer. Return ONLY JSON, no markdown, no backticks:
{"score":<0-10>,"strengths":["..."],"weaknesses":["..."],"improvedAnswer":"...","keywords":["..."],"summary":"..."}

Question: ${question}
Topic: ${skill}
Answer: ${answer}`;

    const result = await model.generateContent(prompt);
    const text = result.response.text().trim()
      .replace(/```json/g, '').replace(/```/g, '').trim();
    return JSON.parse(text);
  } catch (err) {
    console.error('❌ Gemini evaluateAnswer error:', err.message);
    return { score: 5, strengths: ['Answer provided'], weaknesses: ['Could not evaluate'], improvedAnswer: answer, keywords: [], summary: 'Evaluation unavailable.' };
  }
};

const generateChatResponse = async (conversationHistory, skill, difficulty) => {
  try {
    const model = getModel();
    const history = conversationHistory
      .map(m => `${m.role === 'assistant' ? 'Interviewer' : 'Candidate'}: ${m.content}`)
      .join('\n');

    const prompt = `You are interviewing a candidate on ${skill} at ${difficulty} level.
Based on their last answer, ask ONE specific follow-up question. Be concise. Plain text only.

${history}

Interviewer:`;

    const result = await model.generateContent(prompt);
    return result.response.text().trim();
  } catch (err) {
    console.error('❌ Gemini chat error:', err.message);
    return `Interesting! Can you give a specific example from a real project?`;
  }
};

const analyzeResume = async (resumeText) => {
  try {
    const model = getModel();
    const prompt = `Analyze this resume. Return ONLY JSON, no markdown:
{"skills":[],"experience":"","strengths":[],"improvements":[],"recommendedRoles":[],"interviewTopics":[]}

Resume: ${resumeText.substring(0, 3000)}`;

    const result = await model.generateContent(prompt);
    const text = result.response.text().trim()
      .replace(/```json/g, '').replace(/```/g, '').trim();
    return JSON.parse(text);
  } catch (err) {
    console.error('❌ Gemini analyzeResume error:', err.message);
    return { skills: [], experience: '', strengths: [], improvements: [], recommendedRoles: [], interviewTopics: [] };
  }
};

module.exports = { generateQuestions, evaluateAnswer, generateChatResponse, analyzeResume };