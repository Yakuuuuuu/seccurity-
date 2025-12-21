const express = require('express');
const router = express.Router();
const {
    validateRegister,
    validateLogin,
    validateOtp,
    register,
    login,
    getMe,
    verifyOtp,
    resendOtp,
    getCustomers,
    getCustomer,
    updateCustomer,
    updatePassword,
    forgotPassword,
    resetPassword,
    deleteCustomer,
    uploadImage,
} = require('../controllers/customer');
const { protect, authorize } = require('../middleware/auth');
const { loginLimiter, registerLimiter, passwordResetLimiter } = require('../middleware/bruteForce');
const upload = require('../middleware/uploads');

// Registration flow (with brute-force protection)
router.post('/register', registerLimiter, validateRegister, upload.single('profilePicture'), register);
router.post('/login', loginLimiter, validateLogin, login);
router.post('/verify-otp', validateOtp, verifyOtp);
router.post('/resend-otp', passwordResetLimiter, resendOtp); // Rate limited to prevent abuse

// Password management (with brute-force protection)
router.post('/forgot-password', passwordResetLimiter, forgotPassword);
router.post('/reset-password/:token', passwordResetLimiter, resetPassword);

// Customer profile management
router.get('/getCustomers', protect, authorize('admin'), getCustomers);
router.get('/:id', protect, getCustomer);
router.get('/me', protect, getMe);
router.put('/update/:id', protect, upload.single('profilePicture'), updateCustomer);
router.put('/updatePassword/:id', protect, updatePassword);
router.delete('/:id', protect, authorize('admin'), deleteCustomer);

// Upload profile image
router.post(
    '/uploadImage',
    protect,
    authorize('admin', 'customer'),
    upload.single('profilePicture'),
    uploadImage
);

module.exports = router;