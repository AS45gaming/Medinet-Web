
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FiMail, FiPhone, FiArrowRight } from 'react-icons/fi';
import { forgotPassword } from '../services/authService'; 

const ForgotPassword = () => {
  const [identifier, setIdentifier] = useState('');
  const [method, setMethod] = useState('email');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [message, setMessage] = useState({ text: '', type: '' });
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setMessage({ text: '', type: '' });

    try {
      // Create proper payload object
      const payload = {
        email: method === 'email' ? identifier : undefined,
        phone: method === 'phone' ? identifier : undefined
      };
      
      await forgotPassword(payload);
      setMessage({
        text: `A password reset link has been sent to ${identifier}`,
        type: 'success',
      });
      setTimeout(() => navigate('/patient-login'), 2000);
    } catch (error: any) {
      setMessage({
        text: error.response?.data?.message || 'Failed to send reset link. Please try again.',
        type: 'error',
      });
    } finally {
      setIsSubmitting(false);
    }
  };
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-50 py-12 px-4 sm:px-6 lg:px-8">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.3 }}
        className="max-w-md mx-auto bg-white shadow-xl rounded-2xl overflow-hidden"
      >
        <div className="p-8">
          <h2 className="text-2xl font-bold text-center text-gray-800 mb-2">
            Forgot Password
          </h2>
          <p className="text-center text-gray-600 mb-6">
            Enter your email or phone number to receive a password reset link
          </p>
          {message.text && (
            <div
              className={`mb-6 p-3 rounded-lg flex items-center ${
                message.type === 'error'
                  ? 'bg-red-100 text-red-700'
                  : 'bg-green-100 text-green-700'
              }`}
              role="alert"
            >
              <span>{message.text}</span>
            </div>
          )}
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="flex mb-6 rounded-lg overflow-hidden bg-gray-100 p-1">
              {[
                { value: 'email', icon: <FiMail />, label: 'Email' },
                { value: 'phone', icon: <FiPhone />, label: 'Phone' },
              ].map((m) => (
                <button
                  key={m.value}
                  type="button"
                  onClick={() => {
                    setMethod(m.value);
                    setIdentifier('');
                    setMessage({ text: '', type: '' });
                  }}
                  className={`flex-1 py-2 flex items-center justify-center space-x-2 rounded-md transition-colors ${
                    method === m.value
                      ? 'bg-white shadow-sm text-blue-600'
                      : 'text-gray-600'
                  }`}
                >
                  {m.icon}
                  <span>{m.label}</span>
                </button>
              ))}
            </div>
            <div>
              <label
                htmlFor="identifier"
                className="block text-sm font-medium text-gray-700 mb-2"
              >
                {method === 'email' ? 'Email Address' : 'Phone Number'}
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-500">
                  {method === 'email' ? <FiMail /> : <FiPhone />}
                </div>
                <input
                  type={method === 'email' ? 'email' : 'tel'}
                  id="identifier"
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder={method === 'email' ? 'your@email.com' : '+1 (123) 456-7890'}
                  required
                  aria-describedby="identifier-error"
                />
                {message.type === 'error' && (
                  <p id="identifier-error" className="mt-1 text-sm text-red-600">
                    {message.text}
                  </p>
                )}
              </div>
            </div>
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              type="submit"
              disabled={isSubmitting || !identifier}
              className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-medium py-3 px-4 rounded-lg shadow-md hover:shadow-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isSubmitting ? (
                <span className="flex items-center justify-center">
                  <svg
                    className="animate-spin -ml-1 mr-3 h-5 w-5 text-white"
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                  >
                    <circle
                      className="opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="4"
                    ></circle>
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                    ></path>
                  </svg>
                  Sending...
                </span>
              ) : (
                <span className="flex items-center justify-center">
                  Send Reset Link <FiArrowRight className="ml-2" />
                </span>
              )}
            </motion.button>
          </form>
          <div className="text-center mt-6">
            <a
              href="/patient/login"
              className="text-blue-600 hover:text-blue-800 font-medium"
            >
              Back to Login
            </a>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default ForgotPassword;
