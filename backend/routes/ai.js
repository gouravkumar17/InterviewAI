const express = require('express');
const router = express.Router();
const { generateQuestion, evaluateAnswer, chatMessage } = require('../controllers/aiController');
const { protect } = require('../middleware/auth');
router.post('/generate-question', protect, generateQuestion);
router.post('/evaluate-answer', protect, evaluateAnswer);
router.post('/chat', protect, chatMessage);
module.exports = router;
