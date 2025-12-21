const jwt = require("jsonwebtoken");
const asyncHandler = require("./async");
const Customer = require("../models/Customer");
const AuditLogger = require("../utils/audit");

// Protect routes (Authentication Middleware with Session Management)
exports.protect = asyncHandler(async (req, res, next) => {
    let token;

    if (
        req.headers.authorization &&
        req.headers.authorization.startsWith("Bearer")
    ) {
        // Extract token from Bearer header
        token = req.headers.authorization.split(" ")[1];
    }

    // Ensure token exists
    if (!token) {
        return res.status(401).json({ message: "Not authorized, no token" });
    }

    try {
        // Verify token
        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        // Fetch user from DB (without password)
        req.user = await Customer.findById(decoded.id).select("-password");

        if (!req.user) {
            return res.status(401).json({ message: "User not found" });
        }

        // Check if account is locked
        if (req.user.lockUntil && req.user.lockUntil > Date.now()) {
            const ipAddress = req.ip || req.connection.remoteAddress || 'unknown';
            await AuditLogger.logAuthEvent(
                "Locked Account Access Attempt",
                req.user._id,
                req.user.email,
                false,
                "Attempted to access locked account",
                ipAddress
            );
            return res.status(423).json({
                message: "Account is temporarily locked due to multiple failed login attempts",
            });
        }

        next();
    } catch (err) {
        const ipAddress = req.ip || req.connection.remoteAddress || 'unknown';
        await AuditLogger.logAuthEvent(
            "Invalid Token Attempt",
            null,
            'unknown',
            false,
            `Invalid or expired token: ${err.message}`,
            ipAddress
        );
        return res.status(401).json({ message: "Invalid token" });
    }
});

// Role-Based Authorization Middleware
exports.authorize = (...roles) => {
    return (req, res, next) => {
        if (!req.user || !roles.includes(req.user.role)) {
            return res.status(403).json({
                message: `User role '${req.user.role}' is not authorized to access this route`,
            });
        }
        next();
    };
};
