import React, { useState, useEffect } from 'react';
import { Key, Save, AlertCircle, CheckCircle, Eye, EyeOff, Loader } from 'lucide-react';
import { getActiveApiKey, saveApiKey, getCurrentUser } from '../utils/auth';

interface UserProfileProps {
  onApiKeySaved: () => void;
}

const UserProfile: React.FC<UserProfileProps> = ({ onApiKeySaved }) => {
  const [apiKey, setApiKey] = useState('');
  const [showApiKey, setShowApiKey] = useState(false);
  const [hasExistingKey, setHasExistingKey] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    loadExistingKey();
  }, []);

  const loadExistingKey = async () => {
    try {
      setIsLoading(true);
      const user = await getCurrentUser();
      if (user) {
        const existingKey = await getActiveApiKey(user.id);
        if (existingKey) {
          setHasExistingKey(true);
          setApiKey(existingKey);
        }
      }
    } catch (err) {
      console.error('Error loading API key:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const validateApiKey = (key: string): boolean => {
    if (!key || (!key.startsWith('sk-') && !key.startsWith('sk-or-v1-'))) {
      setError('API key must start with "sk-" or "sk-or-v1-"');
      return false;
    }
    if (key.length < 40) {
      setError('API key appears to be incomplete');
      return false;
    }
    return true;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess(false);

    if (!validateApiKey(apiKey)) {
      return;
    }

    try {
      setIsSaving(true);
      const user = await getCurrentUser();
      if (!user) {
        throw new Error('User not authenticated');
      }

      const result = await saveApiKey(user.id, apiKey);
      if (result.error) {
        throw result.error;
      }

      setSuccess(true);
      setHasExistingKey(true);
      setTimeout(() => {
        onApiKeySaved();
      }, 1500);
    } catch (err: any) {
      setError(err.message || 'Failed to save API key');
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return (
      <div className="glass-card p-8 shadow-2xl animate-slide-up">
        <div className="flex items-center justify-center py-12">
          <Loader className="w-8 h-8 text-primary-500 animate-spin" />
        </div>
      </div>
    );
  }

  return (
    <div className="glass-card p-8 shadow-2xl animate-slide-up">
      <div className="flex items-center mb-6">
        <div className="bg-[#a80704] p-3 rounded-xl mr-4">
          <Key className="w-6 h-6 text-white" />
        </div>
        <div>
          <h2 className="text-xl font-semibold text-white">OpenRouter API Key</h2>
          <p className="text-white/60 text-sm">
            {hasExistingKey ? 'Update your API key' : 'Add your API key to get started'}
          </p>
        </div>
      </div>

      {error && (
        <div className="mb-6 p-4 bg-primary-900/20 backdrop-blur-sm border border-primary-600/30 rounded-xl">
          <div className="flex items-center">
            <AlertCircle className="w-5 h-5 text-primary-400 mr-3 flex-shrink-0" />
            <div>
              <p className="text-primary-400 text-sm font-medium">Error</p>
              <p className="text-primary-300 text-sm">{error}</p>
            </div>
          </div>
        </div>
      )}

      {success && (
        <div className="mb-6 p-4 bg-accent-900/20 backdrop-blur-sm border border-accent-600/30 rounded-xl">
          <div className="flex items-center">
            <CheckCircle className="w-5 h-5 text-accent-400 mr-3 flex-shrink-0" />
            <div>
              <p className="text-accent-400 text-sm font-medium">Success!</p>
              <p className="text-accent-300 text-sm">API key saved successfully</p>
            </div>
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <label className="block text-sm font-medium text-white mb-2">
            OpenRouter API Key
          </label>
          <div className="relative">
            <Key className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-white/50" />
            <input
              type={showApiKey ? 'text' : 'password'}
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
              className="input-glass w-full pl-10 pr-12 py-3 text-sm"
              placeholder="sk-or-v1-..."
              required
            />
            <button
              type="button"
              onClick={() => setShowApiKey(!showApiKey)}
              className="absolute right-3 top-1/2 transform -translate-y-1/2 text-white/50 hover:text-white/80 transition-colors"
            >
              {showApiKey ? (
                <EyeOff className="w-5 h-5" />
              ) : (
                <Eye className="w-5 h-5" />
              )}
            </button>
          </div>
          <p className="mt-2 text-xs text-white/50">
            Your API key is encrypted and stored securely
          </p>
        </div>

        <button
          type="submit"
          disabled={isSaving}
          className="w-full btn-primary py-3 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
        >
          {isSaving ? (
            <div className="flex items-center justify-center">
              <div className="animate-spin rounded-full h-5 w-5 border-2 border-white border-t-transparent mr-3"></div>
              Saving...
            </div>
          ) : (
            <div className="flex items-center justify-center">
              <Save className="w-5 h-5 mr-2" />
              {hasExistingKey ? 'Update API Key' : 'Save API Key'}
            </div>
          )}
        </button>
      </form>

      <div className="mt-6 p-4 bg-dark-800/50 backdrop-blur-sm border border-primary-700/30 rounded-xl">
        <p className="text-sm text-white/70 mb-2">Need an OpenRouter API key?</p>
        <a
          href="https://openrouter.ai/keys"
          target="_blank"
          rel="noopener noreferrer"
          className="text-sm text-accent-400 hover:text-accent-300 transition-colors"
        >
          Get your API key from OpenRouter →
        </a>
      </div>
    </div>
  );
};

export default UserProfile;
