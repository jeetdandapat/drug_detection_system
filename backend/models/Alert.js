// backend/models/Alert.js
const mongoose = require('mongoose');

const alertSchema = new mongoose.Schema({
  type: {
    type: String,
    enum: ['new_suspect', 'high_risk_message', 'network_detected', 'pattern_change', 'critical_activity'],
    required: true
  },
  severity: { type: String, enum: ['low', 'medium', 'high', 'critical'], required: true },
  title: { type: String, required: true },
  description: String,
  
  // Related entities
  suspect: { type: mongoose.Schema.Types.ObjectId, ref: 'Suspect' },
  platform: { type: String, enum: ['telegram', 'instagram', 'facebook', 'whatsapp', 'twitter', 'other'] },
  messageContent: String,
  keywords: [String],
  riskScore: { type: Number, min: 0, max: 100 },
  
  // Assignment
  assignedTo: { type: mongoose.Schema.Types.ObjectId, ref: 'PoliceStation' },
  assignedState: String,
  
  // Status
  status: {
    type: String,
    enum: ['new', 'acknowledged', 'investigating', 'resolved', 'false_positive'],
    default: 'new'
  },
  acknowledgedAt: Date,
  acknowledgedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  resolvedAt: Date,
  resolvedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  resolutionNotes: String,
  
  // AI detection metadata
  aiConfidence: { type: Number, min: 0, max: 1 },
  detectionModel: String,
  
  // Location data (if available)
  location: {
    lat: Number,
    lng: Number,
    city: String,
    state: String
  }
}, { timestamps: true });

alertSchema.index({ severity: 1, status: 1 });
alertSchema.index({ assignedTo: 1, createdAt: -1 });
alertSchema.index({ createdAt: -1 });
alertSchema.index({ assignedState: 1, severity: 1 });

module.exports = mongoose.model('Alert', alertSchema);
