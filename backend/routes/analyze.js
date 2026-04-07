// backend/routes/analyze.js
const express     = require('express');
const router      = express.Router();
const { protect } = require('../middleware/auth');
const aiService   = require('../services/aiService');
const logger      = require('../utils/logger');

router.post('/', protect, async (req, res, next) => {
  try {
    const { text, platform = 'auto' } = req.body;

    if (!text || !text.trim()) {
      return res.status(400).json({ success: false, message: 'text field is required' });
    }

    if (text.length > 2000) {
      return res.status(400).json({ success: false, message: 'text too long (max 2000 characters)' });
    }

    const result = await aiService.analyzeText(text.trim(), platform);

    logger.info(`[ANALYZE] user=${req.user.email} platform=${platform} score=${result.riskScore}`);

    res.json({ success: true, data: result });

  } catch (error) {
    next(error);
  }
});

module.exports = router;
