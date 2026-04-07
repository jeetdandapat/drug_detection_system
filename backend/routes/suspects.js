// backend/routes/suspects.js
const express = require('express');
const router = express.Router();
const suspectController = require('../controllers/suspectController');
const { protect } = require('../middleware/auth');

router.use(protect);
router.get('/', suspectController.getSuspects);
router.get('/stats/platform', suspectController.getPlatformStats);
router.post('/analyze', suspectController.analyzeText);
router.get('/:id', suspectController.getSuspectById);
router.get('/:id/network', suspectController.getSuspectNetwork);
router.post('/:id/block', suspectController.blockSuspect);
router.post('/:id/flag', suspectController.flagSuspect);
router.post('/:id/note', suspectController.addNote);

module.exports = router;
