// backend/models/Report.js
const mongoose = require('mongoose');

const reportSchema = new mongoose.Schema({
  title: { type: String, required: true },
  type: {
    type: String,
    enum: ['suspect_profile', 'station_summary', 'state_report', 'alert_report', 'network_analysis'],
    required: true
  },
  generatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  station: { type: mongoose.Schema.Types.ObjectId, ref: 'PoliceStation' },
  state: String,

  // What this report covers
  relatedSuspects: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Suspect' }],
  relatedAlerts: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Alert' }],

  // Date range covered
  dateRange: {
    from: Date,
    to: Date
  },

  // Summary stats embedded in the report
  summary: {
    totalSuspects: Number,
    totalAlerts: Number,
    criticalAlerts: Number,
    blockedUsers: Number,
    topPlatforms: [String],
    topKeywords: [String]
  },

  // File storage (if PDF exported)
  fileUrl: String,
  fileSize: Number,

  status: { type: String, enum: ['draft', 'final'], default: 'final' },
  notes: String
}, { timestamps: true });

reportSchema.index({ generatedBy: 1, createdAt: -1 });
reportSchema.index({ station: 1 });

module.exports = mongoose.model('Report', reportSchema);
