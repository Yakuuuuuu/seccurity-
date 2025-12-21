// utils/sendEmail.js
const nodemailer = require('nodemailer');

/**
 * sendEmail with SMTP (nodemailer) and optional SendGrid fallback.
 * If SENDGRID_API_KEY is provided in env and SMTP fails, the function will attempt SendGrid.
 */
const sendEmail = async (options) => {
  // Validate SMTP-related env vars only when using SMTP
  const smtpRequired = ['EMAIL_HOST', 'EMAIL_PORT', 'EMAIL_USER', 'EMAIL_PASS', 'EMAIL_FROM'];
  const missingSmtpVars = smtpRequired.filter((k) => !process.env[k]);

  // Helper to attempt send via SendGrid
  const trySendGrid = async (opts, originalError) => {
    if (!process.env.SENDGRID_API_KEY) {
      // No SendGrid configured
      const e = new Error(originalError?.message || 'No SMTP and no SendGrid configured');
      e.original = originalError;
      throw e;
    }

    try {
      const sg = require('@sendgrid/mail');
      sg.setApiKey(process.env.SENDGRID_API_KEY);

      const msg = {
        to: opts.email,
        from: process.env.EMAIL_FROM || opts.from || process.env.EMAIL_USER,
        subject: opts.subject,
        text: opts.message,
        html: `<div style="font-family: Arial, sans-serif;">${opts.message.replace(/\n/g, '<br>')}</div>`,
      };
      const result = await sg.send(msg);
      console.log('\u2705 Sent via SendGrid:', result[0]?.statusCode);
      return result;
    } catch (sgErr) {
      console.error('\u274c SendGrid sending failed:', sgErr.message || sgErr);
      const e = new Error('Both SMTP and SendGrid sending failed');
      e.smtpError = originalError;
      e.sendGridError = sgErr;
      throw e;
    }
  };

  // If SMTP env vars are missing, skip SMTP and try SendGrid immediately
  if (missingSmtpVars.length > 0) {
    console.warn('\u26a0\ufe0f SMTP env missing, attempting SendGrid if configured');
    return trySendGrid(options, new Error(`Missing SMTP env variables: ${missingSmtpVars.join(', ')}`));
  }

  // Clean password
  const emailPass = process.env.EMAIL_PASS.trim().replace(/\s+/g, '').replace(/['\"]/g, '');
  if (emailPass.length !== 16) {
    console.warn(`\u26a0\ufe0f Warning: EMAIL_PASS length is ${emailPass.length}. If using Gmail App Password, it should be 16 characters.`);
  }

  // Build transporter
  const transporter = nodemailer.createTransport({
    host: process.env.EMAIL_HOST,
    port: parseInt(process.env.EMAIL_PORT, 10),
    secure: process.env.EMAIL_PORT === '465',
    auth: { user: process.env.EMAIL_USER, pass: emailPass },
    connectionTimeout: 60000,
    greetingTimeout: 30000,
    socketTimeout: 60000,
    tls: { rejectUnauthorized: false },
  });

  // Define mail options
  const mailOptions = {
    from: `\"Musicio\" <${process.env.EMAIL_FROM}>`,
    to: options.email,
    subject: options.subject,
    text: options.message,
    html: `<div style="font-family: Arial, sans-serif; max-width:600px">${options.message.replace(/\n/g, '<br>')}</div>`,
  };

  try {
    console.log('Verifying SMTP connection...');
    await transporter.verify();
    console.log('\u2705 SMTP Server is ready');
    console.log('\ud83d\udce7 Sending email to:', options.email);
    const info = await transporter.sendMail(mailOptions);
    console.log('\u2705 Email sent via SMTP:', info.messageId, info.response);
    return info;
  } catch (err) {
    console.error('\u274c SMTP Error:', err && (err.message || err));
    // Try SendGrid fallback
    return trySendGrid(options, err);
  }
};

module.exports = sendEmail;