import nodemailer from 'nodemailer';
import dotenv from 'dotenv';

dotenv.config();

const host = process.env.MAIL_HOST;
const port = process.env.MAIL_PORT ? Number(process.env.MAIL_PORT) : undefined;
const user = process.env.MAIL_USER;
const pass = process.env.MAIL_PASS;
const from = process.env.MAIL_FROM || 'KAG Tiles <no-reply@kagtiles.com>';

export async function sendMail(to: string, subject: string, text: string, html?: string) {
  if (!host || !port || !user || !pass) {
    // If mailer is not configured, log and return a resolved promise (non-blocking)
    console.info('Mailer not configured; skipping sending email. Subject:', subject);
    console.info('Would send to:', to);
    return Promise.resolve();
  }

  const transporter = nodemailer.createTransport({
    host,
    port,
    secure: port === 465,
    auth: { user, pass }
  });

  return transporter.sendMail({ from, to, subject, text, html });
}
