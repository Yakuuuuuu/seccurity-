const asyncHandler = require('./async');
const ActivityLog = require('../models/activityLog');

// Enhanced Role-Based Access Control with Permissions
const PERMISSIONS = {
    admin: [
        'read:all',
        'write:all',
        'delete:all',
        'manage:users',
        'manage:orders',
        'manage:products',
        'manage:categories',
        'view:analytics',
        'manage:settings',
    ],
    customer: [
        'read:own',
        'write:own',
        'update:own',
        'delete:own',
        'view:own-orders',
        'manage:own-cart',
        'manage:own-wishlist',
    ],
};

// Check if user has specific permission
exports.hasPermission = (requiredPermission) => {
    return asyncHandler(async (req, res, next) => {
        if (!req.user) {
            return res.status(401).json({
                success: false,
                message: "Authentication required",
            });
        }

        const userPermissions = PERMISSIONS[req.user.role] || [];
        
        if (!userPermissions.includes(requiredPermission)) {
            const ipAddress = req.ip || req.connection.remoteAddress || 'unknown';
            
            // Log unauthorized access attempt
            try {
                await ActivityLog.create({
                    action: "Unauthorized Access Attempt",
                    userId: req.user._id,
                    userEmail: req.user.email,
                    success: false,
                    details: `User attempted to access resource requiring permission: ${requiredPermission}`,
                    ipAddress: ipAddress,
                });
            } catch (error) {
                console.error('Error logging unauthorized access:', error);
            }
            
            return res.status(403).json({
                success: false,
                message: `Access denied. Required permission: ${requiredPermission}`,
            });
        }

        next();
    });
};

// Check if user has any of the required permissions
exports.hasAnyPermission = (...requiredPermissions) => {
    return asyncHandler(async (req, res, next) => {
        if (!req.user) {
            return res.status(401).json({
                success: false,
                message: "Authentication required",
            });
        }

        const userPermissions = PERMISSIONS[req.user.role] || [];
        const hasPermission = requiredPermissions.some(perm => userPermissions.includes(perm));
        
        if (!hasPermission) {
            const ipAddress = req.ip || req.connection.remoteAddress || 'unknown';
            
            try {
                await ActivityLog.create({
                    action: "Unauthorized Access Attempt",
                    userId: req.user._id,
                    userEmail: req.user.email,
                    success: false,
                    details: `User attempted to access resource requiring one of: ${requiredPermissions.join(', ')}`,
                    ipAddress: ipAddress,
                });
            } catch (error) {
                console.error('Error logging unauthorized access:', error);
            }
            
            return res.status(403).json({
                success: false,
                message: "Access denied. Insufficient permissions",
            });
        }

        next();
    });
};

// Check if user owns the resource or is admin
exports.ownsResourceOrAdmin = (resourceUserIdField = 'userId') => {
    return asyncHandler(async (req, res, next) => {
        if (!req.user) {
            return res.status(401).json({
                success: false,
                message: "Authentication required",
            });
        }

        // Admin can access any resource
        if (req.user.role === 'admin') {
            return next();
        }

        // Check if user owns the resource
        const resourceId = req.params.id || req.params.userId || req.body[resourceUserIdField];
        
        if (resourceId && resourceId.toString() !== req.user._id.toString()) {
            const ipAddress = req.ip || req.connection.remoteAddress || 'unknown';
            
            try {
                await ActivityLog.create({
                    action: "Unauthorized Resource Access Attempt",
                    userId: req.user._id,
                    userEmail: req.user.email,
                    success: false,
                    details: `User attempted to access resource ${resourceId} they do not own`,
                    ipAddress: ipAddress,
                });
            } catch (error) {
                console.error('Error logging unauthorized resource access:', error);
            }
            
            return res.status(403).json({
                success: false,
                message: "Access denied. You can only access your own resources",
            });
        }

        next();
    });
};

// Export permissions for use in routes
exports.PERMISSIONS = PERMISSIONS;

