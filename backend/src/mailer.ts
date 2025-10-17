import nodemailer from 'nodemailer';
import pino from 'pino';
import dotenv from 'dotenv';

dotenv.config();
const log = pino({ level: process.env.LOG_LEVEL || 'info' });

const host = process.env.MAIL_HOST;

let transporter: nodemailer.Transporter | null = null;

if (host) {
  transporter = nodemailer.createTransport({
    host: process.env.MAIL_HOST,
    port: Number(process.env.MAIL_PORT || 587),
    secure: false,
    auth: process.env.MAIL_USER
n      ? { user: process.env.MAIL_USER, pass: process.env.MAIL_PASS }
      : undefined,
  });
}

export async function sendAck(to: string, subject: string, text: string) {
  const from = process.env.MAIL_FROM || 'KAG Tiles <no-reply@kagtiles.com>';
  if (!transporter) {
    log.info({ to, subject }, 'No SMTP configured; logging email to stdout');
    log.info(`EMAIL [${to}] SUBJECT: ${subject}\n${text}`);
    return;
  }
  try {
    await transporter.sendMail({ from, to, subject, text });
    log.info({ to, subject }, 'Acknowledgement email sent');
  } catch (err) {
    log.error({ err, to }, 'Failed to send email');
  }
}
