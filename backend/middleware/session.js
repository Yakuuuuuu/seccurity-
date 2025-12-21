const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const asyncHandler = require('./async');
const Customer = require('../models/Customer');
const ActivityLog = require('../models/activityLog');

// Session Management Model (in-memory or can be moved to Redis/DB)
const activeSessions = new Map();

// Create secure session
exports.createSession = async (userId, req) => {
    const sessionId = crypto.randomBytes(32).toString('hex');
    const ipAddress = req.ip || req.connection.remoteAddress || 'unknown';
    const userAgent = req.headers['user-agent'] || 'unknown';
    
    const sessionData = {
        userId: userId.toString(),
        sessionId,
        ipAddress,
        userAgent,
        createdAt: new Date(),
        lastActivity: new Date(),
        isActive: true,
    };
    
    // Store session
    activeSessions.set(sessionId, sessionData);
    
    // Log session creation
    try {
        await ActivityLog.create({
            action: "Session Created",
            userId: userId,
            userEmail: (await Customer.findById(userId))?.email || 'unknown',
            success: true,
            details: `New session created from IP: ${ipAddress}`,
            ipAddress: ipAddress,
        });
    } catch (error) {
        console.error('Error logging session creation:', error);
    }
    
    return sessionId;
};

// Validate and refresh session
exports.validateSession = asyncHandler(async (req, res, next) => {
    const token = req.headers.authorization?.split(' ')[1];
    
    if (!token) {
        return res.status(401).json({ message: "No session token provided" });
    }
    
    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        const user = await Customer.findById(decoded.id).select("-password");
        
        if (!user) {
            return res.status(401).json({ message: "User not found" });
        }
        
        // Check if account is locked
        if (user.lockUntil && user.lockUntil > Date.now()) {
            return res.status(423).json({
                message: "Account is temporarily locked due to multiple failed login attempts",
            });
        }
        
        // Attach user to request
        req.user = user;
        req.sessionId = decoded.sessionId || null;
        
        next();
    } catch (error) {
        return res.status(401).json({ message: "Invalid or expired session" });
    }
});

// Destroy session
exports.destroySession = async (sessionId, userId) => {
    if (sessionId && activeSessions.has(sessionId)) {
        activeSessions.delete(sessionId);
    }
    
    // Log session destruction
    try {
        const user = await Customer.findById(userId);
        if (user) {
            await ActivityLog.create({
                action: "Session Destroyed",
                userId: userId,
                userEmail: user.email,
                success: true,
                details: "User session terminated",
                ipAddress: 'unknown',
            });
        }
    } catch (error) {
        console.error('Error logging session destruction:', error);
    }
};

// Get all active sessions for a user (for security monitoring)
exports.getUserSessions = (userId) => {
    const userSessions = [];
    activeSessions.forEach((session, sessionId) => {
        if (session.userId === userId.toString() && session.isActive) {
            userSessions.push({
                sessionId,
                ipAddress: session.ipAddress,
                userAgent: session.userAgent,
                createdAt: session.createdAt,
                lastActivity: session.lastActivity,
            });
        }
    });
    return userSessions;
};

// Cleanup inactive sessions (run periodically)
exports.cleanupInactiveSessions = () => {
    const now = new Date();
    const maxInactiveTime = 24 * 60 * 60 * 1000; // 24 hours
    
    activeSessions.forEach((session, sessionId) => {
        const inactiveTime = now - session.lastActivity;
        if (inactiveTime > maxInactiveTime) {
            activeSessions.delete(sessionId);
        }
    });
};

// Run cleanup every hour
setInterval(() => {
    exports.cleanupInactiveSessions();
}, 60 * 60 * 1000);

