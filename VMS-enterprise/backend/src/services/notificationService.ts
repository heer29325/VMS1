import nodemailer from 'nodemailer';
import twilio, { Twilio } from 'twilio';
import { logger } from '../utils/logger';

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: Number(process.env.SMTP_PORT),
  secure: false,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS
  }
});

let twilioClient: Twilio | null = null;

if (
  process.env.TWILIO_ACCOUNT_SID &&
  process.env.TWILIO_ACCOUNT_SID.startsWith('AC') &&
  process.env.TWILIO_AUTH_TOKEN
) {
  twilioClient = twilio(
    process.env.TWILIO_ACCOUNT_SID,
    process.env.TWILIO_AUTH_TOKEN
  );
} else {
  logger.warn('Twilio is not configured. SMS and WhatsApp notifications are disabled.');
}

export const sendEmail = async (
  to: string,
  subject: string,
  html: string
) => {
  try {
    await transporter.sendMail({
      from: `"VMS" <${process.env.SMTP_USER}>`,
      to,
      subject,
      html
    });

    logger.info(`Email sent to ${to}`);
  } catch (err) {
    logger.error(`Email failed to ${to}:`, err);
    throw err;
  }
};

export const sendSMS = async (
  to: string,
  body: string
) => {
  if (!twilioClient) {
    logger.warn('SMS skipped. Twilio is not configured.');
    return;
  }

  try {
    await twilioClient.messages.create({
      body,
      to,
      from: process.env.TWILIO_PHONE
    });

    logger.info(`SMS sent to ${to}`);
  } catch (err) {
    logger.error(`SMS failed to ${to}:`, err);
    throw err;
  }
};

export const sendWhatsApp = async (
  to: string,
  body: string
) => {
  if (!twilioClient) {
    logger.warn('WhatsApp skipped. Twilio is not configured.');
    return;
  }

  try {
    await twilioClient.messages.create({
      body,
      to: `whatsapp:${to}`,
      from: `whatsapp:${process.env.TWILIO_PHONE}`
    });

    logger.info(`WhatsApp sent to ${to}`);
  } catch (err) {
    logger.error(`WhatsApp failed to ${to}:`, err);
    throw err;
  }
};

export const sendVisitorApprovalNotification = async (
  email: string,
  name: string,
  status: string
) => {
  const subject = `Visit ${status}`;
  const html = `<p>Dear ${name}, your visit request has been ${status}.</p>`;

  await sendEmail(email, subject, html);
};