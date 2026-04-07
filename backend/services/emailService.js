const nodemailer = require("nodemailer")
const logger = require("../utils/logger")

const transporter = nodemailer.createTransport({
  host: process.env.EMAIL_HOST,
  port: process.env.EMAIL_PORT,
  secure: false,
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS
  }
})


const sendEmail = async ({ to, subject, html }) => {

  try {

    const info = await transporter.sendMail({
      from: `"Drug Detection HQ" <${process.env.EMAIL_USER}>`,
      to,
      subject,
      html
    })

    logger.info(`Email sent: ${info.messageId}`)

  } catch (error) {

    logger.error("Email Error:", error.message)

  }

}



// REGISTRATION EMAIL
exports.sendRegistrationRequestToHQ = async ({ station, officerName, designation }) => {

  const html = `
  <h2>New Police Station Registration</h2>

  <p><b>Station:</b> ${station.name}</p>
  <p><b>State:</b> ${station.state}</p>
  <p><b>District:</b> ${station.district}</p>
  <p><b>Email:</b> ${station.email}</p>
  <p><b>Officer:</b> ${officerName}</p>
  <p><b>Designation:</b> ${designation}</p>
  <p><b>Phone:</b> ${station.phone}</p>

  <p>Login to HQ dashboard to approve.</p>
  `

  await sendEmail({
    to: process.env.HQ_EMAIL,
    subject: `New Station Registration: ${station.name}`,
    html
  })

}



// APPROVAL EMAIL
exports.sendApprovalWithCredentials = async ({ station, loginId, tempPassword }) => {

  const html = `
  <h2>Police Station Approved</h2>

  <p>Your station <b>${station.name}</b> has been approved.</p>

  <h3>Login Credentials</h3>

  <p><b>Login ID:</b> ${loginId}</p>
  <p><b>Password:</b> ${tempPassword}</p>

  <p>Login Here:</p>
  <a href="${process.env.FRONTEND_URL}/login">
  ${process.env.FRONTEND_URL}/login
  </a>

  <p>Please change password after first login.</p>
  `

  await sendEmail({
    to: station.email,
    subject: "Station Approved - Login Credentials",
    html
  })

}