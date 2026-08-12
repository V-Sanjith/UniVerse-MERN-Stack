const express = require('express');
const router = express.Router();
const { generateAIAssistantContent } = require('../controllers/aiAssistantController');
const { protect } = require('../middleware/authMiddleware');

router.post('/analyze', protect, generateAIAssistantContent);

module.exports = router;
