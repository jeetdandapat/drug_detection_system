const express = require('express')
const router = express.Router()

const authController = require('../controllers/authController')
const { protect } = require('../middleware/auth')

router.post('/login', authController.login)
router.post('/register-station', authController.registerStation)

router.get('/me', protect, authController.getMe)
router.post('/change-password', protect, authController.changePassword)

router.post('/setup-otp', protect, authController.setupOtp)
router.post('/verify-otp', protect, authController.verifyOtp)

module.exports = router