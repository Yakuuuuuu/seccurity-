const nodemailer = require('nodemailer');
const fs = require('fs');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../config/config.env') });

const runCheck = async () => {
  try {
    const requiredEnvVars = ['EMAIL_HOST', 'EMAIL_PORT', 'EMAIL_USER', 'EMAIL_PASS', 'EMAIL_FROM'];
    const missing = requiredEnvVars.filter(k => !process.env[k]);
    if (missing.length) {
      console.error('Missing env vars:', missing.join(', '));
      process.exit(2);
    }

    const emailPass = process.env.EMAIL_PASS.trim().replace(/\s+/g, '').replace(/['"]/g, '');
    console.log('Using email config:');
    console.log({
      host: process.env.EMAIL_HOST,
      port: process.env.EMAIL_PORT,
      user: process.env.EMAIL_USER,
      from: process.env.EMAIL_FROM,
      passLength: emailPass.length
    });

    const transporter = nodemailer.createTransport({
      host: process.env.EMAIL_HOST,
      port: parseInt(process.env.EMAIL_PORT, 10),
      secure: process.env.EMAIL_PORT === '465',
      auth: { user: process.env.EMAIL_USER, pass: emailPass },
      tls: { rejectUnauthorized: false },
      connectionTimeout: 30000,
      greetingTimeout: 10000,
    });

    console.log('Verifying SMTP connection...');
    try {
      await transporter.verify();
      console.log('\u2705 SMTP verified: server is ready to send messages');
    } catch (err) {
      console.error('\u274c SMTP verification failed');
      console.error('Error code:', err.code);
      console.error('Response:', err.response);
      console.error(err);
      process.exit(3);
    }

    // If TEST_EMAIL env var is set, send a tiny test message
    const testEmail = process.env.TEST_EMAIL || process.env.EMAIL_USER;
    if (testEmail) {
      console.log('Sending test message to:', testEmail);
      const info = await transporter.sendMail({
        from: `"Musicio Test" <${process.env.EMAIL_FROM}>`,
        to: testEmail,
        subject: 'Musicio SMTP test',
        text: 'This is a test message from smtpCheck.js',
      });
      console.log('\u2705 Test message sent');
      console.log('MessageId:', info.messageId);
      console.log('Response:', info.response);
    }

    process.exit(0);
  } catch (error) {
    console.error('\u274c smtpCheck error:', error.message);
    console.error(error);
    process.exit(4);
  }
};

runCheck();
