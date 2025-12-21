const mongoose = require('mongoose');

const activityLogSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Customer',
        default: null,
    },
    userEmail: {
        type: String,
        default: null,
    },
    action: {
        type: String,
        required: [true, "Action is required"],
        enum: [
            "Registration Attempt",
            "Login Attempt",
            "OTP Verification Attempt",
            "OTP Verification",
            "Resend OTP Attempt",
            "Resend OTP",
            "Update Profile Attempt",
            "Update Password Attempt",
            "Password Reset Request",
            "Password Reset Attempt",
            "Delete Customer Attempt",
            "Image Upload Attempt",
            "Brute-Force Attempt",
            "Registration Brute-Force Attempt",
            "Password Reset Brute-Force Attempt",
            "Unauthorized Access Attempt",
            "Unauthorized Resource Access Attempt",
            "Session Created",
            "Session Destroyed",
            "Security Test Performed",
        ],
    },
    success: {
        type: Boolean,
        required: [true, "Success status is required"],
    },
    details: {
        type: String,
        required: [true, "Details are required"],
    },
    ipAddress: {
        type: String,
        required: false,
    },
    metadata: {
        type: mongoose.Schema.Types.Mixed,
        default: {},
    },
    timestamp: {
        type: Date,
        default: Date.now,
    },
}, {
    timestamps: true,
});

// Index for faster queries
activityLogSchema.index({ userId: 1, timestamp: -1 });
activityLogSchema.index({ ipAddress: 1, timestamp: -1 });
activityLogSchema.index({ action: 1, timestamp: -1 });

module.exports = mongoose.model('ActivityLog', activityLogSchema);