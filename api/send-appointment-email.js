import nodemailer from 'nodemailer';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { GMAIL_SENDER, GMAIL_APP_PASSWORD, SALON_RECIPIENTS } = process.env;

  if (!GMAIL_SENDER || !GMAIL_APP_PASSWORD || !SALON_RECIPIENTS) {
    return res.status(500).json({
      error: 'Missing email environment variables on server'
    });
  }

  const recipients = SALON_RECIPIENTS.split(',')
    .map((email) => email.trim())
    .filter(Boolean);

  if (recipients.length === 0) {
    return res.status(500).json({ error: 'No salon recipients configured' });
  }

  try {
    const booking =
      typeof req.body === 'string' ? JSON.parse(req.body) : req.body || {};

    const transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: GMAIL_SENDER,
        pass: GMAIL_APP_PASSWORD
      }
    });

    const lines = Object.entries(booking).map(
      ([key, value]) =>
        `${key}: ${Array.isArray(value) ? value.join(', ') : value}`
    );

    await transporter.sendMail({
      from: GMAIL_SENDER,
      to: recipients.join(', '),
      subject: "New Appointment Request — Chofia's Glam",
      text: lines.join('\n') || 'New appointment request submitted.'
    });

    return res.status(200).json({
      ok: true,
      recipients
    });
  } catch (err) {
    return res.status(500).json({
      error: err.message || 'Failed to send appointment email'
    });
  }
}