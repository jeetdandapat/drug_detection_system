// backend/controllers/suspectController.js
const Suspect = require('../models/Suspect');
const Alert = require('../models/Alert');
const PoliceStation = require('../models/PoliceStation');
const aiService = require('../services/aiService');
const logger = require('../utils/logger');

// GET /api/suspects
exports.getSuspects = async (req, res, next) => {
  try {
    const { platform, status, riskLevel, page = 1, limit = 20, search } = req.query;
    const query = {};

    // Scope by station or all (for HQ)
    if (req.user.role === 'station_admin') {
      query.assignedTo = req.user.station._id;
    } else if (req.user.role !== 'hq_admin') {
      query.assignedTo = req.user.station._id;
    }

    if (platform) query.platform = platform;
    if (status) query.status = status;
    if (riskLevel) query.riskLevel = riskLevel;
    if (search) query.$or = [
      { username: { $regex: search, $options: 'i' } },
      { displayName: { $regex: search, $options: 'i' } }
    ];

    const [suspects, total] = await Promise.all([
      Suspect.find(query)
        .sort({ riskScore: -1, lastActivity: -1 })
        .skip((page - 1) * limit)
        .limit(parseInt(limit))
        .populate('assignedTo', 'name state'),
      Suspect.countDocuments(query)
    ]);

    res.json({ success: true, data: suspects, pagination: { total, page: parseInt(page), limit: parseInt(limit) } });
  } catch (error) { next(error); }
};

// GET /api/suspects/:id
exports.getSuspectById = async (req, res, next) => {
  try {
    const suspect = await Suspect.findById(req.params.id)
      .populate('assignedTo', 'name state stateCode')
      .populate('blockedBy', 'name');
    if (!suspect) return res.status(404).json({ success: false, message: 'Suspect not found.' });
    res.json({ success: true, data: suspect });
  } catch (error) { next(error); }
};

// POST /api/suspects/:id/block
exports.blockSuspect = async (req, res, next) => {
  try {
    const { notes } = req.body;
    const suspect = await Suspect.findByIdAndUpdate(req.params.id, {
      status: 'blocked',
      blockedAt: new Date(),
      blockedBy: req.user._id,
      investigationNotes: notes
    }, { new: true });

    if (!suspect) return res.status(404).json({ success: false, message: 'Suspect not found.' });

    // Update station stats
    await PoliceStation.findByIdAndUpdate(suspect.assignedTo, { $inc: { 'stats.blockedUsers': 1 } });

    // Emit real-time update
    global.io?.emit('suspect-blocked', { suspectId: suspect._id, username: suspect.username });

    res.json({ success: true, message: `${suspect.username} has been blocked.`, data: suspect });
  } catch (error) { next(error); }
};

// POST /api/suspects/:id/flag
exports.flagSuspect = async (req, res, next) => {
  try {
    const suspect = await Suspect.findByIdAndUpdate(req.params.id, { status: 'flagged' }, { new: true });
    if (!suspect) return res.status(404).json({ success: false, message: 'Suspect not found.' });
    res.json({ success: true, message: 'Suspect flagged for investigation.', data: suspect });
  } catch (error) { next(error); }
};

// GET /api/suspects/:id/network
exports.getSuspectNetwork = async (req, res, next) => {
  try {
    const suspect = await Suspect.findById(req.params.id);
    if (!suspect) return res.status(404).json({ success: false, message: 'Suspect not found.' });

    // Build network graph data
    const nodes = [{ id: suspect._id, username: suspect.username, platform: suspect.platform, riskScore: suspect.riskScore, type: 'primary' }];
    const edges = [];

    for (const account of suspect.connectedAccounts) {
      const connectedSuspect = await Suspect.findOne({ username: account.username, platform: account.platform });
      if (connectedSuspect) {
        nodes.push({ id: connectedSuspect._id, username: connectedSuspect.username, platform: connectedSuspect.platform, riskScore: connectedSuspect.riskScore, type: account.relationship });
        edges.push({ from: suspect._id, to: connectedSuspect._id, relationship: account.relationship, strength: account.connectionStrength });
      }
    }

    res.json({ success: true, data: { nodes, edges } });
  } catch (error) { next(error); }
};

// POST /api/suspects/:id/add-note
exports.addNote = async (req, res, next) => {
  try {
    const { note } = req.body;
    const suspect = await Suspect.findByIdAndUpdate(
      req.params.id,
      { investigationNotes: note },
      { new: true }
    );
    if (!suspect) return res.status(404).json({ success: false, message: 'Suspect not found.' });
    res.json({ success: true, data: suspect });
  } catch (error) { next(error); }
};

// POST /api/suspects/analyze (AI analysis of text)
exports.analyzeText = async (req, res, next) => {
  try {
    const { text, platform } = req.body;
    const result = await aiService.analyzeText(text, platform);
    res.json({ success: true, data: result });
  } catch (error) { next(error); }
};

// GET /api/suspects/stats/platform
exports.getPlatformStats = async (req, res, next) => {
  try {
    const query = req.user.role !== 'hq_admin' ? { assignedTo: req.user.station?._id } : {};
    const stats = await Suspect.aggregate([
      { $match: query },
      { $group: { _id: '$platform', count: { $sum: 1 }, avgRisk: { $avg: '$riskScore' }, blocked: { $sum: { $cond: [{ $eq: ['$status', 'blocked'] }, 1, 0] } } } },
      { $sort: { count: -1 } }
    ]);
    res.json({ success: true, data: stats });
  } catch (error) { next(error); }
};
