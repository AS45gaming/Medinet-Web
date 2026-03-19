import React, { useState, useEffect } from 'react';
import { Shield, Upload, FileText, Eye, EyeOff, Lock, Key, Mail } from 'lucide-react';
import { useServiceAuth } from './ServiceAuthProvider';

const ServiceProviderSignup = () => {
  const [formData, setFormData] = useState({
    organizationName: '',
    organizationType: '',
    workRole: '',
    email: '',
    phone: '',
    address: '',
    city: '',
    state: '',
    country: '',
    password: '',
    confirmPassword: '',
    registrationProof: null,
    termsAccepted: false,
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isVisible, setIsVisible] = useState(false);
  const [showSuccessMessage, setShowSuccessMessage] = useState(false);
  const [uniqueToken, setUniqueToken] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    setIsVisible(true);
  }, []);

  const handleInputChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0] || null;
    handleInputChange('registrationProof', file);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setErrorMessage('');

    // Client-side validation
    if (!formData.organizationName || !formData.organizationType || !formData.workRole ||
      !formData.email || !formData.phone || !formData.address || !formData.city ||
      !formData.state || !formData.country || !formData.password || !formData.confirmPassword) {
      setErrorMessage('Please fill in all required fields.');
      setIsSubmitting(false);
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      setErrorMessage('Passwords do not match. Please check and try again.');
      setIsSubmitting(false);
      return;
    }

    if (formData.password.length < 8) {
      setErrorMessage('Password must be at least 8 characters long.');
      setIsSubmitting(false);
      return;
    }

    if (!formData.termsAccepted) {
      setErrorMessage('You must accept the terms and conditions to proceed.');
      setIsSubmitting(false);
      return;
    }

    if (!formData.registrationProof) {
      setErrorMessage('Please upload your registration proof document.');
      setIsSubmitting(false);
      return;
    }

    try {
      // Create FormData for file upload
      const formDataToSend = new FormData();
      formDataToSend.append('organizationName', formData.organizationName);
      formDataToSend.append('organizationType', formData.organizationType);
      formDataToSend.append('workRole', formData.workRole);
      formDataToSend.append('email', formData.email);
      formDataToSend.append('phone', formData.phone);
      formDataToSend.append('address', formData.address);
      formDataToSend.append('city', formData.city);
      formDataToSend.append('state', formData.state);
      formDataToSend.append('country', formData.country);
      formDataToSend.append('password', formData.password);
      formDataToSend.append('confirmPassword', formData.confirmPassword);
      formDataToSend.append('termsAccepted', formData.termsAccepted.toString());

      if (formData.registrationProof) {
        formDataToSend.append('registrationProof', formData.registrationProof);
      }

      // Send registration request to server
      const response = await fetch(`${import.meta.env.VITE_API_URL}/api/services/register`, {
        method: 'POST',
        body: formDataToSend,
      });

      const result = await response.json();

      if (response.ok && result.success) {
        setUniqueToken(result.data.uniqueToken);
        // Store the registered email for future login attempts
        const registeredEmails = JSON.parse(localStorage.getItem('registeredEmails') || '[]');
        if (!registeredEmails.includes(formData.email)) {
          registeredEmails.push(formData.email);
          localStorage.setItem('registeredEmails', JSON.stringify(registeredEmails));
        }

        setShowSuccessMessage(true);
        setTimeout(() => {
          window.location.href = '/service-provider-login';
        }, 10000);
      } else {
        if (response.status === 400) {
          setErrorMessage(result.message || 'Please check your input and try again.');
        } else if (response.status === 409) {
          setErrorMessage('Email already registered. Please use a different email or try logging in.');
        } else {
          setErrorMessage(result.message || 'Registration failed. Please try again.');
        }
      }
    } catch (error) {
      console.error('Registration error:', error);
      if (error.name === 'TypeError' && error.message.includes('fetch')) {
        setErrorMessage('Unable to connect to server. Please check your internet connection.');
      } else {
        setErrorMessage('Registration failed. An error occurred during registration. Please try again.');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  if (showSuccessMessage) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-indigo-900 flex items-center justify-center p-4">
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-8 text-center transform transition-all duration-500 scale-100">
            <div className="mb-6">
              <div className="mx-auto w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mb-4">
                <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
              </div>
              <h3 className="text-xl font-bold text-slate-800 mb-2">Registration Successful!</h3>
              <p className="text-slate-600 text-base leading-relaxed">
                Your registration has been submitted successfully. One of our agents will verify your organization shortly.
              </p>
              <div className="mt-4 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
                <p className="text-sm font-medium text-yellow-800 mb-2">Important: Save Your Security Token</p>
                <div className="flex items-center gap-2 justify-center">
                  <p className="text-lg font-bold text-yellow-900 select-all">{uniqueToken}</p>
                  <button
                    onClick={() => {
                      navigator.clipboard.writeText(uniqueToken);
                      alert('Token copied to clipboard!');
                    }}
                    className="px-3 py-1 bg-yellow-600 hover:bg-yellow-700 text-white text-sm rounded transition-colors"
                    title="Copy token"
                  >
                    Copy
                  </button>
                </div>
                <p className="text-sm text-yellow-700 mt-2">You will need this token to log in. It will not be shown again.</p>
              </div>
            </div>
            <div className="flex flex-col space-y-3">
              <button
                onClick={() => window.location.href = '/service-provider-login'}
                className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-medium py-3 px-6 rounded-lg transition-all duration-300 transform hover:scale-[1.02] hover:shadow-lg"
              >
                Continue to Login
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={`min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-indigo-900 flex items-center justify-center p-4 relative overflow-hidden transition-all duration-1000 transform ${isVisible ? 'translate-y-0 opacity-100 scale-100' : 'translate-y-8 opacity-0 scale-95'
      }`}>
      {/* Animated background elements */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-blue-400/10 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-indigo-400/10 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }}></div>
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-purple-400/5 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '2s' }}></div>
      </div>

      <div className="w-full max-w-4xl bg-white/95 backdrop-blur-sm rounded-2xl shadow-2xl border-0">
        <div className="text-center py-6">
          <div className="flex justify-center mb-4">
            <div className="bg-gradient-to-br from-blue-600 to-indigo-700 px-6 py-3 rounded-2xl shadow-lg transform transition-all duration-300 hover:scale-110 hover:shadow-xl">
              <h2 className="text-2xl font-bold text-white">MediNet+</h2>
            </div>
          </div>
          <h1 className="text-3xl font-bold bg-gradient-to-r from-slate-800 to-slate-600 bg-clip-text text-transparent mb-2">
            Organization Registration
          </h1>
          <p className="text-slate-600 text-base">
            Register your healthcare organization to join our platform
          </p>
        </div>

        <div className="px-10 pb-8">
          {errorMessage && (
            <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
              <div className="flex items-start">
                <div className="flex-shrink-0">
                  <svg className="h-5 w-5 text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
                  </svg>
                </div>
                <div className="ml-3">
                  <p className="text-sm text-red-700">{errorMessage}</p>
                </div>
              </div>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-8">
            {/* Organization Information */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-slate-800 flex items-center gap-2">
                <Shield className="h-5 w-5 text-blue-600" />
                Organization Information
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label htmlFor="organizationName" className="block text-base font-medium text-slate-700">Organization Name *</label>
                  <input
                    id="organizationName"
                    placeholder="Enter organization name"
                    value={formData.organizationName}
                    onChange={(e) => handleInputChange('organizationName', e.target.value)}
                    required
                    className="w-full h-12 px-4 text-base border-2 border-slate-200 rounded-lg focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 focus:outline-none transition-all duration-200 bg-white text-slate-800 placeholder:text-slate-400"
                  />
                </div>
                <div className="space-y-2">
                  <label htmlFor="organizationType" className="block text-base font-medium text-slate-700">Organization Type *</label>
                  <select
                    id="organizationType"
                    value={formData.organizationType}
                    onChange={(e) => handleInputChange('organizationType', e.target.value)}
                    className="w-full h-12 px-4 text-base border-2 border-slate-200 rounded-lg focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 focus:outline-none transition-all duration-200 bg-white text-slate-800"
                    required
                  >
                    <option value="">Select organization type</option>
                    <option value="hospital">Hospital</option>
                    <option value="clinic">Clinic</option>
                    <option value="nursing">Nursing Service Provider</option>
                    <option value="pharmacy">Pharmacy Provider</option>
                    <option value="lab">LAB/Radiology Provider</option>

                  </select>
                </div>
                <div className="space-y-2">
                  <label htmlFor="workRole" className="block text-base font-medium text-slate-700">Work Role *</label>
                  <input
                    id="workRole"
                    placeholder="Enter your work role (e.g., Administrator, Manager, Director)"
                    value={formData.workRole}
                    onChange={(e) => handleInputChange('workRole', e.target.value)}
                    required
                    className="w-full h-12 px-4 text-base border-2 border-slate-200 rounded-lg focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 focus:outline-none transition-all duration-200 bg-white text-slate-800 placeholder:text-slate-400"
                  />
                </div>
              </div>
            </div>

            {/* Contact Information */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-slate-800">Contact Information</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label htmlFor="email" className="block text-base font-medium text-slate-700">Email ID *</label>
                  <input
                    id="email"
                    type="email"
                    placeholder="Enter email address"
                    value={formData.email}
                    onChange={(e) => handleInputChange('email', e.target.value)}
                    required
                    className="w-full h-12 px-4 text-base border-2 border-slate-200 rounded-lg focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 focus:outline-none transition-all duration-200 bg-white text-slate-800 placeholder:text-slate-400"
                  />
                </div>
                <div className="space-y-2">
                  <label htmlFor="phone" className="block text-base font-medium text-slate-700">Phone Number *</label>
                  <input
                    id="phone"
                    type="tel"
                    placeholder="Enter phone number"
                    value={formData.phone}
                    onChange={(e) => handleInputChange('phone', e.target.value)}
                    required
                    className="w-full h-12 px-4 text-base border-2 border-slate-200 rounded-lg focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 focus:outline-none transition-all duration-200 bg-white text-slate-800 placeholder:text-slate-400"
                  />
                </div>
              </div>
            </div>

            {/* Address Information */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-slate-800">Address Information</h3>
              <div className="space-y-4">
                <div className="space-y-2">
                  <label htmlFor="address" className="block text-base font-medium text-slate-700">Address *</label>
                  <textarea
                    id="address"
                    placeholder="Enter complete address"
                    value={formData.address}
                    onChange={(e) => handleInputChange('address', e.target.value)}
                    required
                    rows={3}
                    className="w-full px-4 py-3 text-base border-2 border-slate-200 rounded-lg focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 focus:outline-none transition-all duration-200 bg-white text-slate-800 placeholder:text-slate-400 resize-none"
                  />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <label htmlFor="city" className="block text-base font-medium text-slate-700">City *</label>
                    <input
                      id="city"
                      placeholder="Enter city"
                      value={formData.city}
                      onChange={(e) => handleInputChange('city', e.target.value)}
                      required
                      className="w-full h-12 px-4 text-base border-2 border-slate-200 rounded-lg focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 focus:outline-none transition-all duration-200 bg-white text-slate-800 placeholder:text-slate-400"
                    />
                  </div>
                  <div className="space-y-2">
                    <label htmlFor="state" className="block text-base font-medium text-slate-700">State *</label>
                    <input
                      id="state"
                      placeholder="Enter state"
                      value={formData.state}
                      onChange={(e) => handleInputChange('state', e.target.value)}
                      required
                      className="w-full h-12 px-4 text-base border-2 border-slate-200 rounded-lg focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 focus:outline-none transition-all duration-200 bg-white text-slate-800 placeholder:text-slate-400"
                    />
                  </div>
                  <div className="space-y-2">
                    <label htmlFor="country" className="block text-base font-medium text-slate-700">Country *</label>
                    <input
                      id="country"
                      placeholder="Enter country"
                      value={formData.country}
                      onChange={(e) => handleInputChange('country', e.target.value)}
                      required
                      className="w-full h-12 px-4 text-base border-2 border-slate-200 rounded-lg focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 focus:outline-none transition-all duration-200 bg-white text-slate-800 placeholder:text-slate-400"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Security Information */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-slate-800">Security Information</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label htmlFor="password" className="block text-base font-medium text-slate-700">Password *</label>
                  <div className="relative">
                    <input
                      id="password"
                      type={showPassword ? "text" : "password"}
                      placeholder="Enter password (min 8 characters)"
                      value={formData.password}
                      onChange={(e) => handleInputChange('password', e.target.value)}
                      required
                      minLength={8}
                      className="w-full h-12 px-4 pr-12 text-base border-2 border-slate-200 rounded-lg focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 focus:outline-none transition-all duration-200 bg-white text-slate-800 placeholder:text-slate-400"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 transform -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors duration-200"
                    >
                      {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                    </button>
                  </div>
                </div>
                <div className="space-y-2">
                  <label htmlFor="confirmPassword" className="block text-base font-medium text-slate-700">Confirm Password *</label>
                  <div className="relative">
                    <input
                      id="confirmPassword"
                      type={showConfirmPassword ? "text" : "password"}
                      placeholder="Confirm your password"
                      value={formData.confirmPassword}
                      onChange={(e) => handleInputChange('confirmPassword', e.target.value)}
                      required
                      className="w-full h-12 px-4 pr-12 text-base border-2 border-slate-200 rounded-lg focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 focus:outline-none transition-all duration-200 bg-white text-slate-800 placeholder:text-slate-400"
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                      className="absolute right-3 top-1/2 transform -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors duration-200"
                    >
                      {showConfirmPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Document Upload */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-slate-800 flex items-center gap-2">
                <FileText className="h-5 w-5 text-blue-600" />
                Document Upload
              </h3>
              <div className="space-y-2">
                <label htmlFor="registrationProof" className="block text-base font-medium text-slate-700">Upload Registration Proof *</label>
                <div className="border-2 border-dashed border-slate-300 rounded-lg p-6 text-center hover:border-blue-400 transition-colors duration-200 bg-slate-50/50">
                  <input
                    id="registrationProof"
                    type="file"
                    accept=".pdf,.jpg,.jpeg,.png,.doc,.docx"
                    onChange={handleFileChange}
                    className="hidden"
                    required
                  />
                  <label htmlFor="registrationProof" className="cursor-pointer">
                    <Upload className="h-8 w-8 mx-auto text-slate-400 mb-2" />
                    <p className="text-base text-slate-600">
                      {formData.registrationProof
                        ? `Selected: ${formData.registrationProof.name}`
                        : "Click to upload registration certificate, license, or other proof documents"
                      }
                    </p>
                    <p className="text-sm text-slate-500 mt-1">
                      Supported formats: PDF, JPG, PNG, DOC, DOCX (Max 5MB)
                    </p>
                  </label>
                </div>
              </div>
            </div>

            {/* Terms and Conditions */}
            <div className="space-y-4">
              <div className="flex items-start space-x-3">
                <input
                  type="checkbox"
                  id="terms"
                  checked={formData.termsAccepted}
                  onChange={(e) => handleInputChange('termsAccepted', e.target.checked)}
                  required
                  className="mt-1 w-4 h-4 text-blue-600 border-2 border-slate-300 rounded focus:ring-blue-500 focus:ring-2"
                />
                <label htmlFor="terms" className="text-base text-slate-700">
                  I agree to the{' '}
                  <a href="#" className="text-blue-600 hover:text-blue-700 hover:underline font-medium">Terms and Conditions</a>
                  {' '}and{' '}
                  <a href="#" className="text-blue-600 hover:text-blue-700 hover:underline font-medium">Privacy Policy</a>*
                </label>
              </div>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              className="w-full h-12 text-base bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-medium rounded-lg transition-all duration-300 transform hover:scale-[1.02] hover:shadow-lg focus:ring-2 focus:ring-blue-500/20 focus:outline-none disabled:opacity-50 disabled:transform-none disabled:hover:scale-100"
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                <div className="flex items-center justify-center gap-3">
                  <div className="animate-spin rounded-full h-5 w-5 border-2 border-white border-t-transparent"></div>
                  <span>Registering Organization...</span>
                </div>
              ) : (
                'Register Organization'
              )}
            </button>

            {/* Login Link */}
            <div className="text-center">
              <p className="text-base text-slate-600">
                Already have an account?{' '}
                <a href="/service-provider-login" className="text-blue-600 hover:text-blue-700 font-medium hover:underline transition-all duration-200 decoration-2 underline-offset-2">
                  Sign in here
                </a>
              </p>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default ServiceProviderSignup;
