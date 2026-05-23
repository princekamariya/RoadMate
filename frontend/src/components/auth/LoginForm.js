import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { EyeIcon, EyeSlashIcon } from '@heroicons/react/24/outline';
import { useAuth } from '../../contexts/AuthContext';
import { validateEmail, validateRequired } from '../../utils/helpers';
import Button from '../common/Button';
import Input from '../common/Input';
import OTPModal from './OTPModal';

const LoginForm = () => {
  const navigate = useNavigate();
  const { login, loading, error, tempEmail, isAuthenticated, user } = useAuth();

  const [formData, setFormData] = useState({
    email: '',
    password: '',
  });
  const [errors, setErrors] = useState({});
  const [showPassword, setShowPassword] = useState(false);
  const [showOTPModal, setShowOTPModal] = useState(false);

  // Monitor authentication state changes and redirect
  useEffect(() => {
    console.log('LoginForm useEffect - Auth state:', {
      isAuthenticated,
      user: user ? `${user.name} (${user.role})` : 'None',
      showOTPModal,
      localStorage: {
        accessToken: localStorage.getItem('accessToken') ? 'Present' : 'Missing',
        user: localStorage.getItem('user') ? 'Present' : 'Missing'
      }
    });
    
    if (isAuthenticated && user && !showOTPModal) {
      console.log('User authenticated, redirecting to dashboard');
      navigate('/dashboard', { replace: true });
    }
  }, [isAuthenticated, user, showOTPModal, navigate]);

  // Handle form input changes
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value,
    }));
    
    // Clear error when user starts typing
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: '',
      }));
    }
  };

  // Validate form
  const validateForm = () => {
    const newErrors = {};

    const emailError = validateEmail(formData.email);
    if (emailError) newErrors.email = emailError;

    const passwordError = validateRequired(formData.password, 'Password');
    if (passwordError) newErrors.password = passwordError;

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) return;

    try {
      console.log('Attempting login...');
      const result = await login(formData.email, formData.password);
      console.log('Login result:', result);
      
      if (result.requiresOTP) {
        console.log('OTP required, showing modal');
        setShowOTPModal(true);
      }
      // If no OTP required, the useEffect will handle the redirect
    } catch (error) {
      console.error('Login error:', error);
      // Error is handled by the context
    }
  };

  // Handle OTP success
  const handleOTPSuccess = () => {
    console.log('OTP verification successful');
    setShowOTPModal(false);
    // The useEffect will handle the redirect
  };

  return (
    <div className="min-h-screen flex">
      {/* Left panel — branding */}
      <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-primary-700 via-primary-600 to-primary-500 flex-col justify-between p-12 relative overflow-hidden">
        <div className="absolute -top-20 -right-20 w-80 h-80 bg-white/5 rounded-full blur-3xl" />
        <div className="absolute -bottom-16 -left-10 w-64 h-64 bg-white/5 rounded-full blur-2xl" />

        {/* logo */}
        <div className="relative z-10 flex items-center gap-2.5">
          <div className="h-10 w-10 bg-white/20 rounded-xl flex items-center justify-center">
            <span className="text-xl font-black text-white">M</span>
          </div>
          <span className="text-2xl font-bold text-white tracking-tight">RoadMate</span>
        </div>

        {/* centre message */}
        <div className="relative z-10">
          <h2 className="text-4xl font-extrabold text-white leading-tight mb-4">
            Every breakdown<br />has a quick fix.
          </h2>
          <p className="text-primary-100 text-lg leading-relaxed mb-8 max-w-sm">
            Hundreds of verified mechanics are online right now, ready to reach you within minutes.
          </p>
          <div className="space-y-3">
            {['Instant mechanic dispatch','Real-time GPS tracking','Fair AI-powered pricing','Secure in-app payments'].map(item => (
              <div key={item} className="flex items-center gap-2 text-primary-100 text-sm">
                <div className="h-5 w-5 bg-white/20 rounded-full flex items-center justify-center shrink-0">
                  <span className="text-white text-xs">✓</span>
                </div>
                {item}
              </div>
            ))}
          </div>
        </div>

        <p className="relative z-10 text-primary-300 text-xs">&copy; 2024 RoadMate Technologies</p>
      </div>

      {/* Right panel — form */}
      <div className="flex-1 flex flex-col justify-center py-12 px-6 sm:px-10 lg:px-16 bg-white">
        <div className="max-w-md w-full mx-auto">
          {/* mobile logo */}
          <div className="flex items-center gap-2 mb-8 lg:hidden">
            <div className="h-9 w-9 bg-primary-600 rounded-xl flex items-center justify-center">
              <span className="text-lg font-black text-white">M</span>
            </div>
            <span className="text-xl font-bold text-secondary-900">RoadMate</span>
          </div>

          <div className="mb-8">
            <h1 className="text-2xl font-extrabold text-secondary-900 mb-1">Welcome back</h1>
            <p className="text-secondary-500 text-sm">
              Don't have an account?{' '}
              <Link to="/register" className="font-semibold text-primary-600 hover:text-primary-500">
                Create one free →
              </Link>
            </p>
          </div>

          <form className="space-y-5" onSubmit={handleSubmit}>
            <Input
              label="Email Address"
              name="email"
              type="email"
              required
              value={formData.email}
              onChange={handleChange}
              error={errors.email}
              placeholder="you@example.com"
            />

            <div className="relative">
              <Input
                label="Password"
                name="password"
                type={showPassword ? 'text' : 'password'}
                required
                value={formData.password}
                onChange={handleChange}
                error={errors.password}
                placeholder="Your password"
              />
              <button
                type="button"
                className="absolute inset-y-0 right-0 pr-3 flex items-center mt-6"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword
                  ? <EyeSlashIcon className="h-5 w-5 text-secondary-400" />
                  : <EyeIcon className="h-5 w-5 text-secondary-400" />}
              </button>
            </div>

            <div className="flex justify-end">
              <Link to="/forgot-password" className="text-sm font-medium text-primary-600 hover:text-primary-500">
                Forgot password?
              </Link>
            </div>

            {error && (
              <div className="bg-danger-50 border border-danger-200 rounded-xl p-3">
                <p className="text-sm text-danger-700">{error}</p>
              </div>
            )}

            <Button type="submit" variant="primary" size="lg" className="w-full" loading={loading} disabled={loading}>
              {loading ? 'Signing in...' : 'Sign In'}
            </Button>
          </form>

          {/* Demo accounts */}
          <div className="mt-8 bg-secondary-50 rounded-xl p-4 border border-secondary-100">
            <p className="text-xs font-bold text-secondary-700 uppercase tracking-wide mb-3">Quick Demo Access</p>
            <div className="space-y-2 text-xs text-secondary-600">
              <div className="flex justify-between">
                <span className="font-medium text-secondary-800">Customer</span>
                <span className="font-mono">john.doe@example.com · Customer123!</span>
              </div>
              <div className="flex justify-between">
                <span className="font-medium text-secondary-800">Mechanic</span>
                <span className="font-mono">rajesh.kumar@roadmate.com · Mechanic123!</span>
              </div>
              <div className="flex justify-between">
                <span className="font-medium text-secondary-800">Admin</span>
                <span className="font-mono">admin@roadmate.com · Admin123!</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* OTP Modal */}
      {showOTPModal && (
        <OTPModal
          isOpen={showOTPModal}
          onClose={() => setShowOTPModal(false)}
          email={tempEmail}
          onSuccess={handleOTPSuccess}
          type="login"
        />
      )}
    </div>
  );
};

export default LoginForm;
