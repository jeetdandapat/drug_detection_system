const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  loginId: { type: String, sparse: true },

  email: {
    type: String,
    required: true,
    lowercase: true
  },

  password: {
    type: String,
    required: true,
    minlength: 8
  },

  role: {
    type: String,
    enum: ['hq_admin', 'station_admin', 'investigator'],
    required: true
  },

  name: { type: String, required: true },

  phone: String,

  station: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'PoliceStation'
  },

  state: String,

  isActive: {
    type: Boolean,
    default: true
  },

  otpSecret: String,

  otpEnabled: {
    type: Boolean,
    default: false
  },

  lastLogin: Date,

  passwordChangedAt: Date,

  failedLoginAttempts: {
    type: Number,
    default: 0
  },

  lockedUntil: Date,

  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }

}, { timestamps: true });


// Hash password
userSchema.pre('save', async function(next){

  if(!this.isModified('password')) return next()

  this.password = await bcrypt.hash(this.password,12)

  this.passwordChangedAt = new Date()

  next()

})


// Compare password
userSchema.methods.comparePassword = async function(candidatePassword){

  return bcrypt.compare(candidatePassword,this.password)

}


// Check if account locked
userSchema.methods.isLocked = function(){

  return this.lockedUntil && this.lockedUntil > new Date()

}


// Generate loginId
userSchema.statics.generateLoginId = function(stateCode,stationId){

  const timestamp = Date.now().toString(36).toUpperCase()

  return `${stateCode}-${stationId}-${timestamp}`

}


// Indexes
userSchema.index({ email:1 })
userSchema.index({ loginId:1 })
userSchema.index({ role:1, state:1 })


module.exports = mongoose.model('User',userSchema)