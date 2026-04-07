// backend/models/Suspect.js
const mongoose = require('mongoose');

const messageSchema = new mongoose.Schema({
  platform: { type: String, enum: ['telegram', 'instagram', 'facebook', 'whatsapp', 'twitter', 'other'] },
  content: String,
  detectedAt: { type: Date, default: Date.now },
  riskScore: { type: Number, min: 0, max: 100 },
  keywords: [String],
  sentiment: String,
  isEncoded: Boolean,
  decodedContent: String,
  messageId: String,
  groupId: String
});

const connectedAccountSchema = new mongoose.Schema({
  platform: String,
  username: String,
  profileUrl: String,
  relationship: { type: String, enum: ['buyer', 'dealer', 'courier', 'unknown'] },
  connectionStrength: { type: Number, min: 0, max: 1 }
});

const suspectSchema = new mongoose.Schema({
  username: { type: String, required: true },
  platform: {
    type: String,
    enum: ['telegram', 'instagram', 'facebook', 'whatsapp', 'twitter', 'other'],
    required: true
  },
  profileUrl: String,
  profilePicture: String,
  displayName: String,
  bio: String,
  
  // Risk assessment
  riskScore: { type: Number, min: 0, max: 100, default: 0 },
  riskLevel: { type: String, enum: ['low', 'medium', 'high', 'critical'], default: 'low' },
  
  // Detection data
  detectedMessages: [messageSchema],
  keywords: [String],
  
  // Network
  connectedAccounts: [connectedAccountSchema],
  
  // Status
  status: {
    type: String,
    enum: ['active', 'flagged', 'blocked', 'under_investigation', 'cleared'],
    default: 'active'
  },
  
  // Assignment
  assignedTo: { type: mongoose.Schema.Types.ObjectId, ref: 'PoliceStation' },
  assignedState: String,
  
  // Investigation
  investigationNotes: String,
  blockedAt: Date,
  blockedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  
  // Metadata
  firstDetected: { type: Date, default: Date.now },
  lastActivity: { type: Date, default: Date.now },
  totalMessages: { type: Number, default: 0 },
  
  // Report generation
  reports: [{
    generatedAt: Date,
    generatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    reportType: String,
    reportUrl: String
  }]
}, { timestamps: true });

suspectSchema.index({ riskScore: -1 });
suspectSchema.index({ platform: 1, status: 1 });
suspectSchema.index({ assignedTo: 1, riskLevel: 1 });
suspectSchema.index({ username: 1, platform: 1 }, { unique: true });

// Update risk level based on score
suspectSchema.pre('save', function(next) {
  if (this.isModified('riskScore')) {
    if (this.riskScore >= 80) this.riskLevel = 'critical';
    else if (this.riskScore >= 60) this.riskLevel = 'high';
    else if (this.riskScore >= 40) this.riskLevel = 'medium';
    else this.riskLevel = 'low';
  }
  next();
});

module.exports = mongoose.model('Suspect', suspectSchema);
