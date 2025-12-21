const ActivityLog = require('../models/activityLog');
const mongoose = require('mongoose');

// Enhanced Audit Logging System
class AuditLogger {
    // Log security event
    static async logSecurityEvent(action, userId, userEmail, success, details, ipAddress, metadata = {}) {
        try {
            await ActivityLog.create({
                action,
                userId: userId || null,
                userEmail: userEmail || 'unknown',
                success,
                details,
                ipAddress: ipAddress || 'unknown',
                timestamp: new Date(),
                metadata: metadata,
            });
        } catch (error) {
            console.error('Error logging security event:', error);
        }
    }

    // Log authentication events
    static async logAuthEvent(action, userId, userEmail, success, details, ipAddress) {
        return this.logSecurityEvent(
            action,
            userId,
            userEmail,
            success,
            details,
            ipAddress,
            { eventType: 'authentication' }
        );
    }

    // Log authorization events
    static async logAuthzEvent(action, userId, userEmail, success, details, ipAddress, resource = null) {
        return this.logSecurityEvent(
            action,
            userId,
            userEmail,
            success,
            details,
            ipAddress,
            { eventType: 'authorization', resource }
        );
    }

    // Log data access events
    static async logDataAccess(action, userId, userEmail, success, details, ipAddress, dataType = null) {
        return this.logSecurityEvent(
            action,
            userId,
            userEmail,
            success,
            details,
            ipAddress,
            { eventType: 'data_access', dataType }
        );
    }

    // Log configuration changes
    static async logConfigChange(action, userId, userEmail, success, details, ipAddress, configType = null) {
        return this.logSecurityEvent(
            action,
            userId,
            userEmail,
            success,
            details,
            ipAddress,
            { eventType: 'configuration', configType }
        );
    }

    // Get audit trail for a user
    static async getUserAuditTrail(userId, limit = 100) {
        try {
            return await ActivityLog.find({ userId })
                .sort({ timestamp: -1 })
                .limit(limit)
                .lean();
        } catch (error) {
            console.error('Error fetching user audit trail:', error);
            return [];
        }
    }

    // Get audit trail for an IP address
    static async getIPAuditTrail(ipAddress, limit = 100) {
        try {
            return await ActivityLog.find({ ipAddress })
                .sort({ timestamp: -1 })
                .limit(limit)
                .lean();
        } catch (error) {
            console.error('Error fetching IP audit trail:', error);
            return [];
        }
    }

    // Get failed login attempts
    static async getFailedLoginAttempts(timeWindowMinutes = 15) {
        try {
            const timeWindow = new Date(Date.now() - timeWindowMinutes * 60 * 1000);
            return await ActivityLog.find({
                action: 'Login Attempt',
                success: false,
                timestamp: { $gte: timeWindow },
            })
                .sort({ timestamp: -1 })
                .lean();
        } catch (error) {
            console.error('Error fetching failed login attempts:', error);
            return [];
        }
    }

    // Get suspicious activities
    static async getSuspiciousActivities(timeWindowMinutes = 60) {
        try {
            const timeWindow = new Date(Date.now() - timeWindowMinutes * 60 * 1000);
            return await ActivityLog.find({
                $or: [
                    { action: 'Brute-Force Attempt' },
                    { action: 'Unauthorized Access Attempt' },
                    { action: 'Unauthorized Resource Access Attempt' },
                ],
                timestamp: { $gte: timeWindow },
            })
                .sort({ timestamp: -1 })
                .lean();
        } catch (error) {
            console.error('Error fetching suspicious activities:', error);
            return [];
        }
    }

    // Generate security report
    static async generateSecurityReport(timeWindowHours = 24) {
        try {
            const timeWindow = new Date(Date.now() - timeWindowHours * 60 * 60 * 1000);
            
            const totalEvents = await ActivityLog.countDocuments({ timestamp: { $gte: timeWindow } });
            const failedAuth = await ActivityLog.countDocuments({
                action: { $in: ['Login Attempt', 'Registration Attempt'] },
                success: false,
                timestamp: { $gte: timeWindow },
            });
            const suspiciousActivities = await ActivityLog.countDocuments({
                $or: [
                    { action: 'Brute-Force Attempt' },
                    { action: 'Unauthorized Access Attempt' },
                ],
                timestamp: { $gte: timeWindow },
            });
            
            return {
                timeWindow: `${timeWindowHours} hours`,
                totalEvents,
                failedAuth,
                suspiciousActivities,
                timestamp: new Date(),
            };
        } catch (error) {
            console.error('Error generating security report:', error);
            return null;
        }
    }
}

module.exports = AuditLogger;

