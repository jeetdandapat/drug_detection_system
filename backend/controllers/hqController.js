const PoliceStation = require('../models/PoliceStation')
const User = require('../models/User')
const emailService = require('../services/emailService')



// ======================
// GET DASHBOARD
// ======================
exports.getDashboard = async (req,res,next)=>{
try{

const totalStations = await PoliceStation.countDocuments({
isRegistered:true
})

const pendingRegistrations = await PoliceStation.countDocuments({
registrationStatus:'pending'
})

const pendingStations = await PoliceStation.find({
registrationStatus:'pending'
}).sort({updatedAt:-1})

res.status(200).json({
success:true,
data:{
overview:{
totalStations,
pendingRegistrations
},
pendingStations
}
})

}catch(error){
next(error)
}
}




// ======================
// GET ALL STATIONS
// ======================
exports.getAllStations = async (req,res,next)=>{
try{

const stations = await PoliceStation.find()
.sort({createdAt:-1})

res.json({
success:true,
data:stations
})

}catch(error){
next(error)
}
}




// ======================
// GET PENDING STATIONS
// ======================
exports.getPendingStations = async (req,res,next)=>{
try{

const stations = await PoliceStation.find({
registrationStatus:'pending'
}).sort({updatedAt:-1})

res.json({
success:true,
data:stations
})

}catch(error){
next(error)
}
}




// ======================
// APPROVE STATION (UPDATED)
// ======================
exports.approveStation = async (req,res,next)=>{
try{

const {id} = req.params

const station = await PoliceStation.findById(id)

if(!station){
return res.status(404).json({
success:false,
message:"Station not found"
})
}


// LOGIN ID
const loginId = `${station.stateCode}-${Date.now()}`


// PASSWORD FORMAT (Station@XXXX)
const tempPassword = `Station@${Math.floor(1000 + Math.random() * 9000)}`


// CREATE USER
const adminUser = new User({

loginId,
email:station.email,
password:tempPassword,
role:"station_admin",

name:`${station.name} Admin`,
phone:station.phone,
station:station._id,
state:station.state

})

await adminUser.save()


// UPDATE STATION
await PoliceStation.findByIdAndUpdate(id,{
registrationStatus:"approved",
isRegistered:true,
approvalDate:new Date(),
admin:adminUser._id
})


// SEND EMAIL
await emailService.sendApprovalWithCredentials({

station:{
name:station.name,
email:station.email
},

loginId,
tempPassword

})


res.json({
success:true,
message:"Station approved successfully",
credentials:{
loginId,
tempPassword
}
})

}catch(error){
next(error)
}
}




// ======================
// REJECT STATION
// ======================
exports.rejectStation = async (req,res,next)=>{
try{

const {id} = req.params
const {reason} = req.body

const station = await PoliceStation.findByIdAndUpdate(
id,
{
registrationStatus:"rejected",
rejectionReason:reason
},
{new:true}
)

if(!station){
return res.status(404).json({
success:false,
message:"Station not found"
})
}

await emailService.sendRejectionNotice({
station,
reason
})

res.json({
success:true,
message:"Station rejected"
})

}catch(error){
next(error)
}
}




// ======================
// STATE REPORT
// ======================
exports.getStateReport = async (req,res,next)=>{
try{

const {state} = req.params

const stations = await PoliceStation.find({
state:state
})

res.json({
success:true,
data:stations
})

}catch(error){
next(error)
}
}