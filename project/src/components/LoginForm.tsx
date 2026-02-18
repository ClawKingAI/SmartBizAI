import React, { useState } from 'react';
import { Bot, Key, Mail, AlertCircle, Lock, LogIn } from 'lucide-react';

interface LoginFormProps {
  onLogin: (email: string, password: string) => void;
  onSwitchToSignup: () => void;
  onForgotPassword: () => void;
  error: string;
  isLoading: boolean;
}

const LoginForm: React.FC<LoginFormProps> = ({
  onLogin,
  onSwitchToSignup,
  onForgotPassword,
  error,
  isLoading
}) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onLogin(email, password);
  };

  return (
    <div className="min-h-screen bg-black flex items-center justify-center p-4 relative overflow-hidden">
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 -left-1/4 w-96 h-96 bg-primary-600/10 rounded-full blur-3xl animate-float"></div>
        <div className="absolute bottom-1/4 -right-1/4 w-96 h-96 bg-accent-500/10 rounded-full blur-3xl animate-float" style={{ animationDelay: '2s' }}></div>
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-primary-700/5 rounded-full blur-2xl animate-float" style={{ animationDelay: '4s' }}></div>
      </div>

      <div className="w-full max-w-md">
        <div className="glass-card p-8 shadow-2xl relative z-10 animate-slide-up">
          <div className="text-center mb-6">
            <h2 className="text-xl font-semibold text-white mb-2">Welcome Back</h2>
            <p className="text-white/60 text-sm">Sign in to continue building</p>
          </div>

          {error && (
            <div className="mb-6 p-4 bg-primary-900/20 backdrop-blur-sm border border-primary-600/30 rounded-xl">
              <div className="flex items-center">
                <AlertCircle className="w-5 h-5 text-primary-400 mr-3 flex-shrink-0" />
                <div>
                  <p className="text-primary-400 text-sm font-medium">Authentication Failed</p>
                  <p className="text-primary-300 text-sm">{error}</p>
                </div>
              </div>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-white mb-2">
                Email Address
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
                Password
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
                />
              </div>
              <div className="mt-2 text-right">
                <button
                  type="button"
                  onClick={onForgotPassword}
                  className="text-sm text-accent-400 hover:text-accent-300 transition-colors"
                >
                  Forgot password?
                </button>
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
                  Signing In...
                </div>
              ) : (
                <div className="flex items-center justify-center">
                  <LogIn className="w-5 h-5 mr-2" />
                  Sign In
                </div>
              )}
            </button>
          </form>

          <div className="mt-8 pt-6 border-t border-primary-700/30">
            <div className="text-center">
              <p className="text-sm text-white/60 mb-3">Don't have an account?</p>
              <button
                onClick={onSwitchToSignup}
                className="btn-secondary inline-flex items-center px-6 py-2 text-sm font-medium"
              >
                <Key className="w-4 h-4 mr-2" />
                Create Account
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

export default LoginForm;
