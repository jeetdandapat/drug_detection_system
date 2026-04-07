// backend/routes/stations.js
const express = require('express');
const router = express.Router();
const PoliceStation = require('../models/PoliceStation');
const { protect, authorize } = require('../middleware/auth');

// Public - get all states and their preloaded stations (for registration form)
router.get('/public/states', async (req, res, next) => {
  try {
    const stations = await PoliceStation.find({}, 'name state stateCode district address isRegistered registrationStatus');
    const grouped = stations.reduce((acc, s) => {
      if (!acc[s.state]) acc[s.state] = { state: s.state, stateCode: s.stateCode, stations: [] };
      acc[s.state].stations.push(s);
      return acc;
    }, {});
    res.json({ success: true, data: Object.values(grouped).sort((a, b) => a.state.localeCompare(b.state)) });
  } catch (error) { next(error); }
});

// Protected routes
router.use(protect);

router.get('/my', async (req, res, next) => {
  try {
    const station = await PoliceStation.findById(req.user.station).populate('admin', 'name email lastLogin');
    if (!station) return res.status(404).json({ success: false, message: 'Station not found.' });
    res.json({ success: true, data: station });
  } catch (error) { next(error); }
});

router.get('/dashboard-stats', async (req, res, next) => {
  try {
    const Suspect = require('../models/Suspect');
    const Alert = require('../models/Alert');
    const stationId = req.user.station?._id;

    const [suspects, alerts, platformStats, recentAlerts] = await Promise.all([
      Suspect.aggregate([
        { $match: { assignedTo: stationId } },
        { $group: { _id: '$status', count: { $sum: 1 } } }
      ]),
      Alert.aggregate([
        { $match: { assignedTo: stationId } },
        { $group: { _id: '$severity', count: { $sum: 1 } } }
      ]),
      Suspect.aggregate([
        { $match: { assignedTo: stationId } },
        { $group: { _id: '$platform', count: { $sum: 1 }, blocked: { $sum: { $cond: [{ $eq: ['$status', 'blocked'] }, 1, 0] } } } }
      ]),
      Alert.find({ assignedTo: stationId }).sort({ createdAt: -1 }).limit(5)
        .populate('suspect', 'username platform riskScore')
    ]);

    res.json({ success: true, data: { suspects, alerts, platformStats, recentAlerts } });
  } catch (error) { next(error); }
});

module.exports = router;
