const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const SecurityTester = require('../utils/securityTest');
const AuditLogger = require('../utils/audit');

// Security testing endpoints (admin only)
router.get('/test', protect, authorize('admin'), async (req, res) => {
    try {
        const results = await SecurityTester.runComprehensiveTest(req, res);
        res.json({ success: true, results });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// Check vulnerabilities
router.get('/vulnerabilities', protect, authorize('admin'), async (req, res) => {
    try {
        const results = await SecurityTester.checkVulnerabilities(req, res);
        res.json({ success: true, results });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// Get security report
router.get('/report', protect, authorize('admin'), async (req, res) => {
    try {
        const hours = parseInt(req.query.hours) || 24;
        const report = await AuditLogger.generateSecurityReport(hours);
        res.json({ success: true, report });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// Get suspicious activities
router.get('/suspicious', protect, authorize('admin'), async (req, res) => {
    try {
        const minutes = parseInt(req.query.minutes) || 60;
        const activities = await AuditLogger.getSuspiciousActivities(minutes);
        res.json({ success: true, activities });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// Get failed login attempts
router.get('/failed-logins', protect, authorize('admin'), async (req, res) => {
    try {
        const minutes = parseInt(req.query.minutes) || 15;
        const attempts = await AuditLogger.getFailedLoginAttempts(minutes);
        res.json({ success: true, attempts });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// Get audit trail for user
router.get('/audit/user/:userId', protect, authorize('admin'), async (req, res) => {
    try {
        const limit = parseInt(req.query.limit) || 100;
        const trail = await AuditLogger.getUserAuditTrail(req.params.userId, limit);
        res.json({ success: true, trail });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// Get audit trail for IP
router.get('/audit/ip/:ipAddress', protect, authorize('admin'), async (req, res) => {
    try {
        const limit = parseInt(req.query.limit) || 100;
        const trail = await AuditLogger.getIPAuditTrail(req.params.ipAddress, limit);
        res.json({ success: true, trail });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

module.exports = router;

