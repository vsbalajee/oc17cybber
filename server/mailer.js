const nodemailer = require('nodemailer');
const logger = require('./logger');
require('dotenv').config();

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: parseInt(process.env.SMTP_PORT || '587', 10),
  secure: false,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS
  }
});

async function sendAcknowledgement(to, subject, text, html) {
  if (!process.env.SMTP_HOST) {
    logger.warn('SMTP not configured, skipping sending email');
    return;
  }

  const mailOptions = {
    from: process.env.MAIL_FROM,
    to,
    subject,
    text,
    html
  };

  try {
    const info = await transporter.sendMail(mailOptions);
    logger.info('Acknowledgement email sent: %s', info.messageId);
  } catch (err) {
    logger.error('Failed to send acknowledgement email: %o', err);
  }
}

module.exports = { sendAcknowledgement };
