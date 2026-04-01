require('dotenv').config();
const { GoogleGenerativeAI } = require('@google/generative-ai');

console.log('SDK version:', require('./node_modules/@google/generative-ai/package.json').version);

// Test with v1beta endpoint directly
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

async function test() {
  try {
    // Try with apiVersion in model config
    const model = genAI.getGenerativeModel(
      { model: 'gemini-2.0-flash' },
      { apiVersion: 'v1beta' }
    );
    const result = await model.generateContent('Say exactly: WORKS');
    console.log('✅ gemini-2.0-flash v1beta:', result.response.text());
  } catch (err) {
    console.log('❌ Failed:', err.message);
  }
}
test();