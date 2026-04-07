const User = require('../models/User')
const PoliceStation = require('../models/PoliceStation')
const { generateToken } = require('../middleware/auth')
const emailService = require('../services/emailService')
const speakeasy = require('speakeasy')


// LOGIN
exports.login = async (req, res, next) => {

  try {

    const { loginId, password, otp } = req.body

    if (!loginId || !password) {
      return res.status(400).json({
        success: false,
        message: "Login ID and password are required."
      })
    }

    const user = await User.findOne({
      $or: [{ loginId }, { email: loginId.toLowerCase() }]
    }).populate("station", "name state stateCode district")

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Invalid credentials."
      })
    }

    const isMatch = await user.comparePassword(password)

    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: "Invalid password."
      })
    }

    if (user.otpEnabled) {

      if (!otp) {
        return res.json({
          success: false,
          requireOtp: true
        })
      }

      const verified = speakeasy.totp.verify({
        secret: user.otpSecret,
        encoding: "base32",
        token: otp,
        window: 2
      })

      if (!verified) {
        return res.status(401).json({
          success: false,
          message: "Invalid OTP"
        })
      }

    }

    const token = generateToken(user._id)

    res.json({
      success: true,
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        loginId: user.loginId,
        role: user.role,
        station: user.station,
        state: user.state
      }
    })

  } catch (error) {
    next(error)
  }

}



// REGISTER STATION
exports.registerStation = async (req, res, next) => {

  try {

    const { stationId, officerName, designation, officialEmail, phone } = req.body

    const station = await PoliceStation.findById(stationId)

    if (!station) {
      return res.status(404).json({
        success: false,
        message: "Police station not found."
      })
    }

    // Already approved
    if (station.isRegistered) {
      return res.status(400).json({
        success: false,
        message: "Station already registered."
      })
    }

    // Already submitted
    if (station.registrationStatus === "pending") {
      return res.status(400).json({
        success: false,
        message: "Registration already submitted."
      })
    }


    const updatedStation = await PoliceStation.findByIdAndUpdate(
      stationId,
      {
        registrationStatus: "pending",

        email: officialEmail || station.email,
        phone: phone || station.phone,

        registrationData: {
          submittedBy: officerName,
          designation: designation,
          submittedAt: new Date()
        }

      },
      { new: true }
    )


    await emailService.sendRegistrationRequestToHQ({
      station: updatedStation,
      officerName,
      designation
    })


    res.json({
      success: true,
      message: "Registration sent to HQ"
    })

  }
  catch (error) {
    next(error)
  }

}



// CHANGE PASSWORD
exports.changePassword = async (req, res, next) => {

  try {

    const { currentPassword, newPassword } = req.body

    const user = await User.findById(req.user._id)

    const isMatch = await user.comparePassword(currentPassword)

    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: "Current password incorrect"
      })
    }

    user.password = newPassword

    await user.save()

    res.json({
      success: true,
      message: "Password changed successfully"
    })

  }
  catch (error) {
    next(error)
  }

}



// GET USER
exports.getMe = async (req, res) => {

  res.json({
    success: true,
    user: req.user
  })

}



// SETUP OTP
exports.setupOtp = async (req, res, next) => {

  try {

    const secret = speakeasy.generateSecret({
      name: `DrugDetection:${req.user.email}`
    })

    await User.findByIdAndUpdate(req.user._id, {
      otpSecret: secret.base32
    })

    res.json({
      success: true,
      secret: secret.base32,
      qrCode: secret.otpauth_url
    })

  }
  catch (error) {
    next(error)
  }

}



// VERIFY OTP
exports.verifyOtp = async (req, res, next) => {

  try {

    const { token } = req.body

    const user = await User.findById(req.user._id)

    const verified = speakeasy.totp.verify({
      secret: user.otpSecret,
      encoding: "base32",
      token,
      window: 2
    })

    if (!verified) {
      return res.status(400).json({
        success: false,
        message: "Invalid OTP"
      })
    }

    await User.findByIdAndUpdate(req.user._id, {
      otpEnabled: true
    })

    res.json({
      success: true,
      message: "OTP enabled successfully"
    })

  }
  catch (error) {
    next(error)
  }

}