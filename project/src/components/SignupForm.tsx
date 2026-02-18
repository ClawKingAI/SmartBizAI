import React, { useState } from 'react';
import { Bot, Key, User, Mail, AlertCircle, Lock, CheckCircle } from 'lucide-react';

interface SignupFormProps {
  onSignup: (email: string, password: string, username: string, fullName: string) => void;
  onSwitchToLogin: () => void;
  error: string;
  isLoading: boolean;
}

const SignupForm: React.FC<SignupFormProps> = ({ onSignup, onSwitchToLogin, error, isLoading }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [username, setUsername] = useState('');
  const [fullName, setFullName] = useState('');
  const [validationError, setValidationError] = useState('');

  const validateForm = (): boolean => {
    if (!email || !password || !confirmPassword || !username) {
      setValidationError('Please fill in all required fields');
      return false;
    }

    if (!/^[a-zA-Z0-9]+$/.test(username)) {
      setValidationError('Username must contain only letters and numbers');
      return false;
    }

    if (username.length < 3) {
      setValidationError('Username must be at least 3 characters');
      return false;
    }

    if (password.length < 6) {
      setValidationError('Password must be at least 6 characters');
      return false;
    }

    if (password !== confirmPassword) {
      setValidationError('Passwords do not match');
      return false;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      setValidationError('Please enter a valid email address');
      return false;
    }

    setValidationError('');
    return true;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (validateForm()) {
      onSignup(email, password, username, fullName);
    }
  };

  return (
    <div className="min-h-screen bg-black flex items-center justify-center p-4 relative overflow-hidden">
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 -left-1/4 w-96 h-96 bg-primary-600/10 rounded-full blur-3xl animate-float"></div>
        <div className="absolute bottom-1/4 -right-1/4 w-96 h-96 bg-accent-500/10 rounded-full blur-3xl animate-float" style={{ animationDelay: '2s' }}></div>
      </div>

      <div className="w-full max-w-md">
        <div className="glass-card p-8 shadow-2xl relative z-10 animate-slide-up">
          <div className="text-center mb-6">
            <h2 className="text-xl font-semibold text-white mb-2">Create Account</h2>
            <p className="text-white/60 text-sm">Sign up to start building AI assistants</p>
          </div>

          {(error || validationError) && (
            <div className="mb-6 p-4 bg-primary-900/20 backdrop-blur-sm border border-primary-600/30 rounded-xl">
              <div className="flex items-center">
                <AlertCircle className="w-5 h-5 text-primary-400 mr-3 flex-shrink-0" />
                <div>
                  <p className="text-primary-400 text-sm font-medium">Error</p>
                  <p className="text-primary-300 text-sm">{error || validationError}</p>
                </div>
              </div>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-sm font-medium text-white mb-2">
                Email Address *
              </label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-white/50" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="input-glass w-full pl-10 pr-4 py-3 text-sm"
                  placeholder="your@email.com"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-white mb-2">
                Username *
              </label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-white/50" />
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="input-glass w-full pl-10 pr-4 py-3 text-sm"
                  placeholder="username"
                  required
                  minLength={3}
                  pattern="[a-zA-Z0-9]+"
                />
              </div>
              <p className="mt-1 text-xs text-white/50">
                Letters and numbers only, minimum 3 characters
              </p>
            </div>

            <div>
              <label className="block text-sm font-medium text-white mb-2">
                Full Name
              </label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-white/50" />
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="input-glass w-full pl-10 pr-4 py-3 text-sm"
                  placeholder="John Doe"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-white mb-2">
                Password *
              </label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-white/50" />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="input-glass w-full pl-10 pr-4 py-3 text-sm"
                  placeholder="••••••••"
                  required
                  minLength={6}
                />
              </div>
              <p className="mt-1 text-xs text-white/50">
                Minimum 6 characters
              </p>
            </div>

            <div>
              <label className="block text-sm font-medium text-white mb-2">
                Confirm Password *
              </label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-white/50" />
                <input
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="input-glass w-full pl-10 pr-4 py-3 text-sm"
                  placeholder="••••••••"
                  required
                  minLength={6}
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full btn-primary py-4 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
            >
              {isLoading ? (
                <div className="flex items-center justify-center">
                  <div className="animate-spin rounded-full h-5 w-5 border-2 border-white border-t-transparent mr-3"></div>
                  Creating Account...
                </div>
              ) : (
                <div className="flex items-center justify-center">
                  <CheckCircle className="w-5 h-5 mr-2" />
                  Create Account
                </div>
              )}
            </button>
          </form>

          <div className="mt-8 pt-6 border-t border-primary-700/30">
            <div className="text-center">
              <p className="text-sm text-white/60 mb-3">Already have an account?</p>
              <button
                onClick={onSwitchToLogin}
                className="btn-secondary inline-flex items-center px-6 py-2 text-sm font-medium"
              >
                <Key className="w-4 h-4 mr-2" />
                Sign In
              </button>
            </div>
          </div>
        </div>

        <div className="text-center mt-8 relative z-10">
          <p className="text-xs text-white/50">
            Powered by OpenAI GPT-4o • Kingdom Life Ascension
          </p>
        </div>
      </div>
    </div>
  );
};

export default SignupForm;
