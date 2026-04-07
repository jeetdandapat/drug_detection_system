// backend/controllers/analyticsController.js
const Suspect = require('../models/Suspect');
const Alert = require('../models/Alert');
const PoliceStation = require('../models/PoliceStation');

// GET /api/analytics/overview
exports.getOverview = async (req, res, next) => {
  try {
    const stationFilter = req.user.role !== 'hq_admin' ? { assignedTo: req.user.station?._id } : {};
    const alertFilter = req.user.role !== 'hq_admin' ? { assignedTo: req.user.station?._id } : {};

    const [totalSuspects, activeSuspects, blockedSuspects, criticalSuspects,
           totalAlerts, newAlerts, criticalAlerts, platformBreakdown] = await Promise.all([
      Suspect.countDocuments(stationFilter),
      Suspect.countDocuments({ ...stationFilter, status: 'active' }),
      Suspect.countDocuments({ ...stationFilter, status: 'blocked' }),
      Suspect.countDocuments({ ...stationFilter, riskLevel: 'critical' }),
      Alert.countDocuments(alertFilter),
      Alert.countDocuments({ ...alertFilter, status: 'new' }),
      Alert.countDocuments({ ...alertFilter, severity: 'critical', status: 'new' }),
      Suspect.aggregate([
        { $match: stationFilter },
        { $group: { _id: '$platform', count: { $sum: 1 }, avgRisk: { $avg: '$riskScore' } } }
      ])
    ]);

    res.json({
      success: true,
      data: {
        suspects: { total: totalSuspects, active: activeSuspects, blocked: blockedSuspects, critical: criticalSuspects },
        alerts: { total: totalAlerts, new: newAlerts, critical: criticalAlerts },
        platformBreakdown
      }
    });
  } catch (error) { next(error); }
};

// GET /api/analytics/timeline
exports.getTimeline = async (req, res, next) => {
  try {
    const { days = 30 } = req.query;
    const startDate = new Date(Date.now() - parseInt(days) * 24 * 60 * 60 * 1000);
    const alertFilter = req.user.role !== 'hq_admin' ? { assignedTo: req.user.station?._id } : {};

    const timeline = await Alert.aggregate([
      { $match: { ...alertFilter, createdAt: { $gte: startDate } } },
      { $group: {
        _id: { date: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } }, severity: '$severity' },
        count: { $sum: 1 }
      }},
      { $sort: { '_id.date': 1 } }
    ]);

    res.json({ success: true, data: timeline });
  } catch (error) { next(error); }
};

// GET /api/analytics/heatmap
exports.getStateHeatmap = async (req, res, next) => {
  try {
    const stateData = await PoliceStation.aggregate([
      { $match: { isRegistered: true } },
      { $group: {
        _id: '$state',
        stateCode: { $first: '$stateCode' },
        totalStations: { $sum: 1 },
        totalAlerts: { $sum: '$stats.totalAlerts' },
        totalSuspects: { $sum: '$stats.totalSuspects' },
        blockedUsers: { $sum: '$stats.blockedUsers' }
      }},
      { $sort: { totalAlerts: -1 } }
    ]);

    res.json({ success: true, data: stateData });
  } catch (error) { next(error); }
};

// GET /api/analytics/risk-distribution
exports.getRiskDistribution = async (req, res, next) => {
  try {
    const filter = req.user.role !== 'hq_admin' ? { assignedTo: req.user.station?._id } : {};
    const distribution = await Suspect.aggregate([
      { $match: filter },
      { $group: { _id: '$riskLevel', count: { $sum: 1 }, avgScore: { $avg: '$riskScore' } } }
    ]);
    res.json({ success: true, data: distribution });
  } catch (error) { next(error); }
};
