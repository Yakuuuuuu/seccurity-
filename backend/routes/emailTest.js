const express = require('express');
const router = express.Router();
const sendEmail = require('../utils/sendEmail');
const { protect, authorize } = require('../middleware/auth');

// Test email configuration (admin only)
router.post('/test', protect, authorize('admin'), async (req, res) => {
  try {
    const { testEmail } = req.body;
    
    if (!testEmail) {
      return res.status(400).json({ 
        success: false, 
        message: 'Please provide testEmail in request body' 
      });
    }

    console.log('🧪 Testing email configuration...');
    
    await sendEmail({
      email: testEmail,
      fname: 'Test User',
      subject: 'Test Email from Musicio',
      message: 'This is a test email to verify your email configuration is working correctly.\n\nIf you received this email, your email setup is working!',
    });

    res.json({ 
      success: true, 
      message: `Test email sent successfully to ${testEmail}. Please check your inbox (and spam folder).` 
    });
  } catch (error) {
    console.error('Email test error:', error);
    res.status(500).json({ 
      success: false, 
      message: error.message,
      details: 'Please check your email configuration in config.env file',
      help: {
        gmailAppPassword: 'Go to Google Account > Security > 2-Step Verification > App Passwords',
        configFile: 'Update EMAIL_PASS in backend/config/config.env',
        format: 'Gmail App Password should be exactly 16 characters with no spaces'
      }
    });
  }
});

module.exports = router;

