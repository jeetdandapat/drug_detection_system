// backend/controllers/reportController.js
const Report = require('../models/Report');
const Suspect = require('../models/Suspect');
const Alert = require('../models/Alert');
const PoliceStation = require('../models/PoliceStation');

// GET /api/reports
exports.getReports = async (req, res, next) => {
  try {
    const query = req.user.role !== 'hq_admin' ? { station: req.user.station?._id } : {};
    const reports = await Report.find(query)
      .populate('generatedBy', 'name')
      .populate('station', 'name state')
      .sort({ createdAt: -1 })
      .limit(50);
    res.json({ success: true, data: reports });
  } catch (error) { next(error); }
};

// POST /api/reports/generate
exports.generateReport = async (req, res, next) => {
  try {
    const { type, suspectIds, startDate, endDate, notes } = req.body;

    const stationId = req.user.station?._id;
    const state = req.user.state;

    // Gather data based on type
    let relatedSuspects = [], relatedAlerts = [];
    let summary = {};

    const dateFilter = startDate && endDate
      ? { createdAt: { $gte: new Date(startDate), $lte: new Date(endDate) } }
      : {};

    const scopeFilter = req.user.role !== 'hq_admin' ? { assignedTo: stationId } : {};

    if (type === 'suspect_profile' && suspectIds?.length) {
      relatedSuspects = suspectIds;
      const suspects = await Suspect.find({ _id: { $in: suspectIds } });
      summary.totalSuspects = suspects.length;
      summary.topPlatforms = [...new Set(suspects.map(s => s.platform))];
      summary.topKeywords = [...new Set(suspects.flatMap(s => s.keywords || []))].slice(0, 10);
    } else {
      const [suspects, alerts] = await Promise.all([
        Suspect.find({ ...scopeFilter, ...dateFilter }).limit(100),
        Alert.find({ ...scopeFilter, ...dateFilter }).limit(100)
      ]);
      relatedSuspects = suspects.map(s => s._id);
      relatedAlerts = alerts.map(a => a._id);
      summary.totalSuspects = suspects.length;
      summary.totalAlerts = alerts.length;
      summary.criticalAlerts = alerts.filter(a => a.severity === 'critical').length;
      summary.blockedUsers = suspects.filter(s => s.status === 'blocked').length;
      summary.topPlatforms = [...new Set(suspects.map(s => s.platform))];
    }

    const report = await Report.create({
      title: `${type.replace('_', ' ').toUpperCase()} - ${new Date().toLocaleDateString()}`,
      type,
      generatedBy: req.user._id,
      station: stationId,
      state,
      relatedSuspects,
      relatedAlerts,
      dateRange: { from: startDate ? new Date(startDate) : undefined, to: endDate ? new Date(endDate) : undefined },
      summary,
      notes
    });

    // Update suspect reports array
    if (relatedSuspects.length) {
      await Suspect.updateMany(
        { _id: { $in: relatedSuspects } },
        { $push: { reports: { generatedAt: new Date(), generatedBy: req.user._id, reportType: type } } }
      );
    }

    res.status(201).json({ success: true, data: report });
  } catch (error) { next(error); }
};

// GET /api/reports/:id
exports.getReportById = async (req, res, next) => {
  try {
    const report = await Report.findById(req.params.id)
      .populate('generatedBy', 'name email')
      .populate('station', 'name state stateCode')
      .populate('relatedSuspects', 'username platform riskScore status keywords')
      .populate('relatedAlerts', 'title severity status platform createdAt');

    if (!report) return res.status(404).json({ success: false, message: 'Report not found.' });
    res.json({ success: true, data: report });
  } catch (error) { next(error); }
};
