
import axios from 'axios';
import { jwtDecode } from 'jwt-decode';
import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { useAuth } from '../../context/AuthContext';

const OtpVerification = () => {
  const { login, getRole, isAuthenticated } = useAuth();
  const { state } = useLocation();
  const navigate = useNavigate();
  const [otp, setOtp] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isResending, setIsResending] = useState(false);
  const [resendCooldown, setResendCooldown] = useState(0);
  const [csrfToken, setCsrfToken] = useState('');
  const [isCsrfLoading, setIsCsrfLoading] = useState(true);

  useEffect(() => {
    const fetchCsrfToken = async () => {
      try {
        const response = await axios.get('http://localhost:3000/api/v1/customer/csrf-token', { withCredentials: true });
        setCsrfToken(response.data.csrfToken);
        console.log('VerifyOtp.jsx: CSRF Token fetched:', response.data.csrfToken);
      } catch (error) {
        console.error('VerifyOtp.jsx: CSRF Token Error:', error.message);
        toast.error('Failed to initialize. Please refresh the page.');
      } finally {
        setIsCsrfLoading(false);
      }
    };
    fetchCsrfToken();
  }, []);

  useEffect(() => {
    if (isAuthenticated) {
      const role = getRole();
      console.log('VerifyOtp.jsx: isAuthenticated changed, role:', role);
      toast.success('Logged in successfully!');

      setTimeout(() => {
        window.location.href = role === 'admin' ? '/admin/dashboard' : '/';
      }, 1500); // Delay to allow toast to show
    }
  }, [isAuthenticated, getRole]);

  // Countdown timer for resend cooldown
  useEffect(() => {
    if (resendCooldown > 0) {
      const timer = setTimeout(() => {
        setResendCooldown(resendCooldown - 1);
      }, 1000);
      return () => clearTimeout(timer);
    }
  }, [resendCooldown]);


  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!otp || otp.length !== 6 || !/^\d{6}$/.test(otp)) {
      toast.error('Please enter a valid 6-digit OTP.');
      return;
    }

    setIsLoading(true);
    try {
      const response = await axios.post(
        'http://localhost:3000/api/v1/customer/verify-otp',
        { userId: state?.userId, otp },
        { headers: { 'X-CSRF-Token': csrfToken }, withCredentials: true }
      );

      console.log('VerifyOtp.jsx: OTP Verification Response:', response.data);

      if (response.data.success) {
        const { token, userId } = response.data;
        if (!token || !userId) {
          throw new Error('Missing token or userId in response');
        }
        console.log('VerifyOtp.jsx: JWT Token:', token);
        const decoded = jwtDecode(token);
        console.log('VerifyOtp.jsx: Decoded JWT:', decoded);
        sessionStorage.clear(); // Clear any stale tokens
        login(token, userId, state?.rememberMe);
        console.log('VerifyOtp.jsx: Login called with:', { userId, rememberMe: state?.rememberMe });
      } else {
        toast.error(response.data.message || 'Invalid or expired OTP.');
      }
    } catch (error) {
      console.error('VerifyOtp.jsx: OTP Verification Error:', error.response?.data || error.message);
      const message = error.response?.data?.message || 'Error verifying OTP. Please try again.';
      toast.error(message);
      if (message.includes('Invalid or expired OTP')) {
        // Don't navigate away, let user resend OTP
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleResendOtp = async () => {
    if (resendCooldown > 0) {
      toast.info(`Please wait ${resendCooldown} seconds before resending.`);
      return;
    }

    setIsResending(true);
    try {
      // Fetch new CSRF token for resend request
      const csrfResponse = await axios.get('http://localhost:3000/api/v1/customer/csrf-token', { withCredentials: true });
      const newCsrfToken = csrfResponse.data.csrfToken;

      const response = await axios.post(
        'http://localhost:3000/api/v1/customer/resend-otp',
        { userId: state?.userId, email: state?.email },
        { 
          headers: { 'X-CSRF-Token': newCsrfToken }, 
          withCredentials: true 
        }
      );

      if (response.data.success) {
        toast.success('New OTP has been sent to your email!');
        setOtp(''); // Clear the input field
        setResendCooldown(60); // 60 second cooldown
        setCsrfToken(newCsrfToken); // Update CSRF token
      } else {
        toast.error(response.data.message || 'Failed to resend OTP. Please try again.');
      }
    } catch (error) {
      console.error('Resend OTP Error:', error.response?.data || error.message);
      const message = error.response?.data?.message || 'Failed to resend OTP. Please try again.';
      
      // If email fails but OTP is in debug mode, show it
      if (error.response?.data?.debug?.otp) {
        toast.warning(`Email failed, but OTP is: ${error.response.data.debug.otp} (Check server logs)`);
      } else {
        toast.error(message);
      }
    } finally {
      setIsResending(false);
    }
  };

  if (!state?.userId || !state?.email) {
    return (
      <div className="flex justify-center items-center min-h-screen bg-[#F3F4F6] font-sans">
        <div className="bg-white p-7 rounded-2xl shadow-lg w-[27rem] max-w-lg">
          <p className="text-sm text-red-500">Invalid session. Please log in again.</p>
          <button
            onClick={() => navigate('/login')}
            className="w-full p-3 mt-4 rounded-lg font-semibold text-white bg-blue-600 hover:bg-blue-700 transition"
          >
            Go to Login
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex justify-center items-center min-h-screen bg-[#F3F4F6] font-sans">
      <div className="bg-white p-7 rounded-2xl shadow-lg w-[27rem] max-w-lg">
        <h2 className="text-3xl font-medium text-start text-gray-800">Verify OTP</h2>
        <p className="text-sm text-gray-500 text-start mb-6 mt-2">
          Enter the 6-digit OTP sent to {state.email || 'your email'}.
        </p>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-gray-700 font-medium">OTP</label>
            <input
              type="text"
              value={otp}
              onChange={(e) => {
                const value = e.target.value.replace(/[^0-9]/g, '');
                setOtp(value);
              }}
              className="w-full p-3 text-black border border-gray-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-blue-600"
              placeholder="Enter 6-digit OTP"
              maxLength={6}
            />
          </div>
          <button
            type="submit"
            disabled={isLoading || isCsrfLoading}
            className={`w-full p-3 rounded-lg font-semibold text-white transition ${isLoading || isCsrfLoading ? 'bg-blue-400 cursor-not-allowed' : 'bg-blue-600 hover:bg-blue-700'
              }`}
          >
            {isLoading ? 'Verifying...' : isCsrfLoading ? 'Loading...' : 'Verify OTP'}
          </button>
        </form>
        
        <div className="mt-4 text-center">
          <p className="text-sm text-gray-600 mb-2">
            Didn't receive the OTP?
          </p>
          <button
            type="button"
            onClick={handleResendOtp}
            disabled={isResending || resendCooldown > 0 || isCsrfLoading}
            className={`text-sm font-medium transition ${
              isResending || resendCooldown > 0 || isCsrfLoading
                ? 'text-gray-400 cursor-not-allowed'
                : 'text-blue-600 hover:text-blue-700 hover:underline'
            }`}
          >
            {isResending
              ? 'Sending...'
              : resendCooldown > 0
              ? `Resend OTP (${resendCooldown}s)`
              : 'Resend OTP'}
          </button>
        </div>
      </div>
      <ToastContainer position="top-right" autoClose={3000} hideProgressBar theme="light" />
    </div>
  );
};

export default OtpVerification;
