// backend/routes/alerts.js
const express = require('express');
const router = express.Router();
const alertController = require('../controllers/alertController');
const { protect } = require('../middleware/auth');

router.use(protect);
router.get('/', alertController.getAlerts);
router.get('/stats', alertController.getAlertStats);
router.get('/:id', alertController.getAlertById);
router.post('/', alertController.createAlert);
router.patch('/:id/acknowledge', alertController.acknowledgeAlert);
router.patch('/:id/resolve', alertController.resolveAlert);

module.exports = router;
