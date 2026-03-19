import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FiLogOut, FiCheckCircle, FiAlertCircle, FiLoader } from 'react-icons/fi';
import { logout } from '../services/authService'; 

const Logout = () => {
  const navigate = useNavigate();
  const [logoutStatus, setLogoutStatus] = useState('pending'); 
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    const performLogout = async () => {
      try {
        // Call the API to properly log out from MongoDB
        await logout(); // Directly call the logout function
        setLogoutStatus('success');
        
        // Redirect after a short delay to show success message
        setTimeout(() => navigate('/patient-login', { replace: true }), 1500);
      } catch (error) {
        setLogoutStatus('error');
        setErrorMessage(error instanceof Error ? error.message : 'An unexpected error occurred');
        
        // Still redirect even on error, but after a longer delay
        setTimeout(() => navigate('/patient-login', { replace: true }), 3000);
      }
    };

    performLogout();
  }, [navigate]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="max-w-md w-full bg-white rounded-2xl shadow-xl overflow-hidden"
      >
        <div className="p-8 text-center">
          <div className="flex justify-center mb-6">
            <motion.div
              initial={{ scale: 0.8 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.2, duration: 0.5 }}
              className={`w-20 h-20 rounded-full flex items-center justify-center text-white shadow-lg ${
                logoutStatus === 'pending'
                  ? 'bg-blue-500'
                  : logoutStatus === 'success'
                  ? 'bg-green-500'
                  : 'bg-red-500'
              }`}
            >
              {logoutStatus === 'pending' && (
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                >
                  <FiLoader className="text-3xl" />
                </motion.div>
              )}
              {logoutStatus === 'success' && <FiCheckCircle className="text-3xl" />}
              {logoutStatus === 'error' && <FiAlertCircle className="text-3xl" />}
            </motion.div>
          </div>
          
          <h2 className="text-2xl font-bold text-gray-800 mb-2">
            {logoutStatus === 'pending' && 'Logging Out...'}
            {logoutStatus === 'success' && 'Logged Out Successfully'}
            {logoutStatus === 'error' && 'Logout Error'}
          </h2>
          
          <p className="text-gray-600 mb-4">
            {logoutStatus === 'pending' && 'Please wait while we securely log you out...'}
            {logoutStatus === 'success' && 'You have been successfully logged out. Redirecting to login...'}
            {logoutStatus === 'error' && `Error: ${errorMessage}. Redirecting to login...`}
          </p>
          
          {logoutStatus === 'pending' && (
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: '100%' }}
              transition={{ duration: 1.5 }}
              className="h-1 bg-blue-200 rounded-full mt-4"
            >
              <div className="h-1 bg-blue-500 rounded-full animate-pulse"></div>
            </motion.div>
          )}
        </div>
      </motion.div>
    </div>
  );
};

export default Logout;