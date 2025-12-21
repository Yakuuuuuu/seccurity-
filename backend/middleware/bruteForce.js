const rateLimit = require('express-rate-limit');
const ActivityLog = require('../models/activityLog');

// Enhanced Brute-Force Prevention for Login
exports.loginLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 5, // Limit each IP to 5 login attempts per windowMs
    message: {
        success: false,
        message: "Too many login attempts from this IP, please try again after 15 minutes",
    },
    standardHeaders: true,
    legacyHeaders: false,
    handler: async (req, res) => {
        const ipAddress = req.ip || req.connection.remoteAddress || 'unknown';
        
        // Log brute-force attempt
        try {
            await ActivityLog.create({
                action: "Brute-Force Attempt",
                userId: null,
                userEmail: req.body?.email || 'unknown',
                success: false,
                details: `Too many login attempts from IP: ${ipAddress}`,
                ipAddress: ipAddress,
            });
        } catch (error) {
            console.error('Error logging brute-force attempt:', error);
        }
        
        res.status(429).json({
            success: false,
            message: "Too many login attempts from this IP, please try again after 15 minutes",
        });
    },
});

// Brute-Force Prevention for Registration
exports.registerLimiter = rateLimit({
    windowMs: 60 * 60 * 1000, // 1 hour
    max: 3, // Limit each IP to 3 registration attempts per hour
    message: {
        success: false,
        message: "Too many registration attempts from this IP, please try again later",
    },
    handler: async (req, res) => {
        const ipAddress = req.ip || req.connection.remoteAddress || 'unknown';
        
        try {
            await ActivityLog.create({
                action: "Registration Brute-Force Attempt",
                userId: null,
                userEmail: req.body?.email || 'unknown',
                success: false,
                details: `Too many registration attempts from IP: ${ipAddress}`,
                ipAddress: ipAddress,
            });
        } catch (error) {
            console.error('Error logging registration brute-force attempt:', error);
        }
        
        res.status(429).json({
            success: false,
            message: "Too many registration attempts from this IP, please try again later",
        });
    },
});

// Brute-Force Prevention for Password Reset
exports.passwordResetLimiter = rateLimit({
    windowMs: 60 * 60 * 1000, // 1 hour
    max: 3, // Limit each IP to 3 password reset attempts per hour
    message: {
        success: false,
        message: "Too many password reset attempts, please try again later",
    },
    handler: async (req, res) => {
        const ipAddress = req.ip || req.connection.remoteAddress || 'unknown';
        
        try {
            await ActivityLog.create({
                action: "Password Reset Brute-Force Attempt",
                userId: null,
                userEmail: req.body?.email || 'unknown',
                success: false,
                details: `Too many password reset attempts from IP: ${ipAddress}`,
                ipAddress: ipAddress,
            });
        } catch (error) {
            console.error('Error logging password reset brute-force attempt:', error);
        }
        
        res.status(429).json({
            success: false,
            message: "Too many password reset attempts, please try again later",
        });
    },
});

// General API Rate Limiter (stricter)
exports.apiLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 100, // Limit each IP to 100 requests per windowMs
    message: {
        success: false,
        message: "Too many requests from this IP, please try again after 15 minutes",
    },
    standardHeaders: true,
    legacyHeaders: false,
});

