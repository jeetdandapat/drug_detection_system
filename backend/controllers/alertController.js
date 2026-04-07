// backend/controllers/alertController.js
const Alert = require('../models/Alert');
const Suspect = require('../models/Suspect');

// GET /api/alerts
exports.getAlerts = async (req, res, next) => {
  try {
    const { severity, status, platform, page = 1, limit = 20 } = req.query;
    const query = {};

    if (req.user.role === 'station_admin') {
      query.assignedTo = req.user.station._id;
    } else if (req.user.role === 'investigator') {
      query.assignedTo = req.user.station._id;
    }

    if (severity) query.severity = severity;
    if (status) query.status = status;
    if (platform) query.platform = platform;

    const [alerts, total] = await Promise.all([
      Alert.find(query)
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(parseInt(limit))
        .populate('suspect', 'username platform riskScore profileUrl')
        .populate('assignedTo', 'name state'),
      Alert.countDocuments(query)
    ]);

    res.json({ success: true, data: alerts, pagination: { total, page: parseInt(page), limit: parseInt(limit) } });
  } catch (error) { next(error); }
};

// GET /api/alerts/:id
exports.getAlertById = async (req, res, next) => {
  try {
    const alert = await Alert.findById(req.params.id)
      .populate('suspect')
      .populate('assignedTo', 'name state stateCode')
      .populate('acknowledgedBy', 'name')
      .populate('resolvedBy', 'name');
    if (!alert) return res.status(404).json({ success: false, message: 'Alert not found.' });
    res.json({ success: true, data: alert });
  } catch (error) { next(error); }
};

// PATCH /api/alerts/:id/acknowledge
exports.acknowledgeAlert = async (req, res, next) => {
  try {
    const alert = await Alert.findByIdAndUpdate(req.params.id, {
      status: 'acknowledged',
      acknowledgedAt: new Date(),
      acknowledgedBy: req.user._id
    }, { new: true });
    if (!alert) return res.status(404).json({ success: false, message: 'Alert not found.' });
    global.io?.to(`station-${alert.assignedTo}`).emit('alert-updated', alert);
    res.json({ success: true, data: alert });
  } catch (error) { next(error); }
};

// PATCH /api/alerts/:id/resolve
exports.resolveAlert = async (req, res, next) => {
  try {
    const { notes, outcome } = req.body;
    const alert = await Alert.findByIdAndUpdate(req.params.id, {
      status: outcome === 'false_positive' ? 'false_positive' : 'resolved',
      resolvedAt: new Date(),
      resolvedBy: req.user._id,
      resolutionNotes: notes
    }, { new: true });
    if (!alert) return res.status(404).json({ success: false, message: 'Alert not found.' });
    global.io?.to(`station-${alert.assignedTo}`).emit('alert-updated', alert);
    res.json({ success: true, data: alert });
  } catch (error) { next(error); }
};

// GET /api/alerts/stats
exports.getAlertStats = async (req, res, next) => {
  try {
    const query = req.user.role !== 'hq_admin' ? { assignedTo: req.user.station?._id } : {};
    
    const [bySeverity, byStatus, byPlatform, trend] = await Promise.all([
      Alert.aggregate([{ $match: query }, { $group: { _id: '$severity', count: { $sum: 1 } } }]),
      Alert.aggregate([{ $match: query }, { $group: { _id: '$status', count: { $sum: 1 } } }]),
      Alert.aggregate([{ $match: query }, { $group: { _id: '$platform', count: { $sum: 1 } } }]),
      Alert.aggregate([
        { $match: { ...query, createdAt: { $gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) } } },
        { $group: { _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } }, count: { $sum: 1 } } },
        { $sort: { _id: 1 } }
      ])
    ]);

    res.json({ success: true, data: { bySeverity, byStatus, byPlatform, trend } });
  } catch (error) { next(error); }
};

// POST /api/alerts (create alert - internal use from AI engine)
exports.createAlert = async (req, res, next) => {
  try {
    const { type, severity, title, description, suspectId, platform, messageContent, keywords, riskScore, stationId, state, aiConfidence } = req.body;

    const alert = await Alert.create({
      type, severity, title, description, platform, messageContent, keywords, riskScore, aiConfidence,
      suspect: suspectId,
      assignedTo: stationId,
      assignedState: state,
      detectionModel: 'drug-nlp-v1'
    });

    // Emit real-time alert to station
    global.io?.to(`station-${stationId}`).emit('new-alert', { alert, severity });
    global.io?.emit('hq-alert', { alert, severity }); // HQ always gets all alerts

    res.status(201).json({ success: true, data: alert });
  } catch (error) { next(error); }
};
