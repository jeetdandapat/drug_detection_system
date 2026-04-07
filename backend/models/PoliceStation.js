const mongoose = require('mongoose');

const policeStationSchema = new mongoose.Schema({

  name:{
    type:String,
    required:true
  },

  state:{
    type:String,
    required:true
  },

  stateCode:{
    type:String,
    required:true,
    uppercase:true
  },

  district:String,

  address:{
    type:String,
    required:true
  },

  email:{
    type:String,
    required:true,
    lowercase:true
  },

  phone:{
    type:String,
    required:true
  },

  // FIXED HERE
  registrationStatus:{
    type:String,
    enum:['not_submitted','pending','under_review','approved','rejected'],
    default:'not_submitted'
  },

  isPreloaded:{
    type:Boolean,
    default:false
  },

  isRegistered:{
    type:Boolean,
    default:false
  },

  registrationDate:Date,

  approvalDate:Date,

  approvedBy:{
    type:mongoose.Schema.Types.ObjectId,
    ref:'User'
  },

  rejectionReason:String,

  stationCode:{
    type:String,
    sparse:true
  },

  admin:{
    type:mongoose.Schema.Types.ObjectId,
    ref:'User'
  },

  registrationData:{
    submittedBy:String,
    designation:String,
    submittedAt:Date,
    verificationCallMade:Boolean,
    verificationNotes:String
  },

  stats:{
    totalAlerts:{ type:Number, default:0 },
    totalSuspects:{ type:Number, default:0 },
    blockedUsers:{ type:Number, default:0 },
    resolvedCases:{ type:Number, default:0 }
  }

},{timestamps:true})


policeStationSchema.index({ state:1, registrationStatus:1 })
policeStationSchema.index({ stationCode:1 })


module.exports = mongoose.model('PoliceStation',policeStationSchema)