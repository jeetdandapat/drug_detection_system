const express = require('express')
const router = express.Router()

const hqController = require('../controllers/hqController')
const { protect, authorize } = require('../middleware/auth')


// ======================
// PROTECT + AUTHORIZE ALL HQ ROUTES
// ======================
router.use(protect)
router.use(authorize('hq_admin'))


// ======================
// DASHBOARD
// ======================
router.get('/dashboard', hqController.getDashboard)


// ======================
// GET ALL STATIONS
// ======================
router.get('/stations', hqController.getAllStations)


// ======================
// GET PENDING STATIONS
// ======================
router.get('/stations/pending', hqController.getPendingStations)


// ======================
// APPROVE STATION
// ======================
router.post('/stations/:id/approve', hqController.approveStation)


// ======================
// REJECT STATION
// ======================
router.post('/stations/:id/reject', hqController.rejectStation)


// ======================
// STATE REPORT
// ======================
router.get('/state-report/:state', hqController.getStateReport)


// ======================
// DEBUG ROUTE
// ======================
router.get('/test', (req,res)=>{
  res.json({
    success:true,
    message:"HQ route working"
  })
})


module.exports = router