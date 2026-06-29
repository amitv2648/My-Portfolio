import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import nodemailer from 'nodemailer';

const app = express();
const PORT = process.env.PORT || 5000;
const SMTP_HOST = process.env.SMTP_HOST;
const SMTP_PORT = process.env.SMTP_PORT ? Number(process.env.SMTP_PORT) : 587;
const SMTP_USER = process.env.SMTP_USER;
const SMTP_PASS = process.env.SMTP_PASS;
const CONTACT_TO_EMAIL = process.env.CONTACT_TO_EMAIL || SMTP_USER;

const transporter = SMTP_HOST && SMTP_USER && SMTP_PASS ? nodemailer.createTransport({
  host: SMTP_HOST,
  port: SMTP_PORT,
  secure: SMTP_PORT === 465,
  auth: {
    user: SMTP_USER,
    pass: SMTP_PASS
  }
}) : null;

app.use(cors());
app.use(express.json());

app.post('/api/contact', async (req, res) => {
  const { name, email, message } = req.body;

  if (!name || !email || !message) {
    return res.status(400).json({ error: 'Missing required fields.' });
  }

  const mailBody = `Name: ${name}\nEmail: ${email}\n\n${message}`;

  if (!transporter || !CONTACT_TO_EMAIL) {
    console.log('Contact submission received, but email is not configured.', { name, email, message });
    return res.json({ success: true, message: 'Message received. Email delivery is not configured yet.' });
  }

  try {
    await transporter.sendMail({
      from: `${name} <${email}>`,
      to: CONTACT_TO_EMAIL,
      subject: `Portfolio contact from ${name}`,
      text: mailBody,
      html: `<p><strong>Name:</strong> ${name}</p><p><strong>Email:</strong> ${email}</p><p>${message.replace(/\n/g, '<br>')}</p>`
    });

    console.log('Contact email sent:', { name, email });
    res.json({ success: true, message: 'Message sent successfully.' });
  } catch (error) {
    console.error('Failed to send contact email:', error);
    res.status(500).json({ error: 'Unable to send email. Please try again later.' });
  }
});

app.listen(PORT, () => {
  console.log(`Portfolio backend listening on http://localhost:${PORT}`);
});
