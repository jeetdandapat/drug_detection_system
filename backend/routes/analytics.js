// backend/routes/analytics.js
const express = require('express');
const router = express.Router();
const analyticsController = require('../controllers/analyticsController');
const { protect } = require('../middleware/auth');

router.use(protect);
router.get('/overview', analyticsController.getOverview);
router.get('/timeline', analyticsController.getTimeline);
router.get('/heatmap', analyticsController.getStateHeatmap);
router.get('/risk-distribution', analyticsController.getRiskDistribution);

module.exports = router;
