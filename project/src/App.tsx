import React, { useState, useEffect } from 'react';
import { Bot } from 'lucide-react';
import BotBuilderForm from './components/BotBuilderForm';
import LoadingAnimation from './components/LoadingAnimation';
import Sidebar from './components/Sidebar';
import LoginForm from './components/LoginForm';
import SignupForm from './components/SignupForm';
import ForgotPassword from './components/ForgotPassword';
import UserProfile from './components/UserProfile';
import Header from './components/Header';
import Hero from './components/Hero';
import Footer from './components/Footer';
import { ThemeProvider } from './contexts/ThemeContext';
import { FormData } from './types';
import { scrapeWebsites } from './utils/scraper';
import { extractFormData } from './utils/scraper';
import { generateBotPrompt } from './utils/openai';
import {
  signIn,
  signUp,
  getCurrentUser,
  getActiveApiKey,
  resetPassword,
  isAuthenticated
} from './utils/auth';

type AuthView = 'login' | 'signup' | 'forgot-password';
type AppView = 'home' | 'bot-builder' | 'settings';

function AppContent() {
  const [step, setStep] = useState<'form' | 'processing' | 'api-key-setup'>('form');
  const [formData, setFormData] = useState<FormData | null>(null);
  const [generatedPrompt, setGeneratedPrompt] = useState<string>('');
  const [error, setError] = useState<string>('');
  const [progress, setProgress] = useState<string>('');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [authView, setAuthView] = useState<AuthView>('login');
  const [authError, setAuthError] = useState('');
  const [authLoading, setAuthLoading] = useState(false);
  const [resetSuccess, setResetSuccess] = useState(false);
  const [hasApiKey, setHasApiKey] = useState(false);
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [currentView, setCurrentView] = useState<AppView>('home');

  useEffect(() => {
    checkAuthStatus();
  }, []);

  const checkAuthStatus = async () => {
    try {
      setCheckingAuth(true);
      const authenticated = await isAuthenticated();
      setIsLoggedIn(authenticated);

      if (authenticated) {
        const user = await getCurrentUser();
        if (user) {
          const apiKey = await getActiveApiKey(user.id);
          setHasApiKey(!!apiKey);
          if (!apiKey) {
            setStep('api-key-setup');
          } else {
            setCurrentView('bot-builder');
          }
        }
      }
    } catch (error) {
      console.error('Auth check error:', error);
      setIsLoggedIn(false);
    } finally {
      setCheckingAuth(false);
    }
  };

  const handleSignup = async (email: string, password: string, username: string, fullName: string) => {
    setAuthLoading(true);
    setAuthError('');

    try {
      const { user, error } = await signUp(email, password, username, fullName);

      if (error) {
        throw error;
      }

      if (user) {
        setIsLoggedIn(true);
        setStep('api-key-setup');
      }
    } catch (err: any) {
      setAuthError(err.message || 'Signup failed. Please try again.');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleLogin = async (email: string, password: string) => {
    setAuthLoading(true);
    setAuthError('');

    try {
      const { user, error } = await signIn(email, password);

      if (error) {
        throw error;
      }

      if (user) {
        const apiKey = await getActiveApiKey(user.id);
        setIsLoggedIn(true);
        setHasApiKey(!!apiKey);

        if (!apiKey) {
          setStep('api-key-setup');
        } else {
          setCurrentView('bot-builder');
        }
      }
    } catch (err: any) {
      setAuthError(err.message || 'Login failed. Please check your credentials.');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleForgotPassword = async (email: string) => {
    setAuthLoading(true);
    setAuthError('');
    setResetSuccess(false);

    try {
      const { error } = await resetPassword(email);

      if (error) {
        throw error;
      }

      setResetSuccess(true);
    } catch (err: any) {
      setAuthError(err.message || 'Failed to send reset email. Please try again.');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleApiKeySaved = () => {
    setHasApiKey(true);
    setStep('form');
    setCurrentView('bot-builder');
  };

  const handleFormSubmit = async (data: FormData) => {
    setFormData(data);
    setStep('processing');
    setError('');
    setGeneratedPrompt('');

    try {
      let scrapedContent = '';

      const urlsToScrape = [
        data.mainWebsiteUrl,
        data.contactPageUrl,
        ...(data.otherUrls ? data.otherUrls.split('\n').filter(url => url.trim()) : [])
      ].filter(url => url && url.trim());

      if (urlsToScrape.length > 0) {
        setProgress('Analyzing website content and extracting knowledge...');
        scrapedContent = await scrapeWebsites(urlsToScrape);

        const extractedData = extractFormData(scrapedContent);

        if (extractedData.offers && !data.offers) {
          setFormData(prev => ({ ...prev!, offers: extractedData.offers }));
        }

        if (extractedData.calendarLink && !data.calendarLink) {
          setFormData(prev => ({ ...prev!, calendarLink: extractedData.calendarLink }));
        }
      } else {
        setProgress('Preparing Smart Business Assistant configuration without website content...');
        scrapedContent = 'No website content provided. Smart Business Assistant will be created with general knowledge based on the specified configuration.';
      }

      setProgress('Generating intelligent AI Smart Business Assistant prompt with advanced algorithms...');
      const prompt = await generateBotPrompt(data, scrapedContent);

      setGeneratedPrompt(prompt);
      setStep('form');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An unexpected error occurred');
      setStep('form');
    }
  };

  const handlePromptUpdate = (newPrompt: string) => {
    setGeneratedPrompt(newPrompt);
  };

  const handleStartOver = () => {
    setFormData(null);
    setGeneratedPrompt('');
    setError('');
    setProgress('');
  };

  const handleGetStarted = () => {
    setCurrentView('bot-builder');
  };

  if (checkingAuth) {
    return (
      <div className="min-h-screen bg-[var(--bg-primary)] flex items-center justify-center">
        <div className="text-center animate-scale-in">
          <div className="icon-gradient-bg inline-block mb-4 animate-pulse-glow">
            <Bot className="w-12 h-12 text-white" />
          </div>
          <p className="text-[var(--text-secondary)]">Loading...</p>
        </div>
      </div>
    );
  }

  if (!isLoggedIn) {
    if (authView === 'signup') {
      return (
        <SignupForm
          onSignup={handleSignup}
          onSwitchToLogin={() => {
            setAuthView('login');
            setAuthError('');
          }}
          error={authError}
          isLoading={authLoading}
        />
      );
    }

    if (authView === 'forgot-password') {
      return (
        <ForgotPassword
          onResetPassword={handleForgotPassword}
          onBackToLogin={() => {
            setAuthView('login');
            setAuthError('');
            setResetSuccess(false);
          }}
          error={authError}
          success={resetSuccess}
          isLoading={authLoading}
        />
      );
    }

    return (
      <LoginForm
        onLogin={handleLogin}
        onSwitchToSignup={() => {
          setAuthView('signup');
          setAuthError('');
        }}
        onForgotPassword={() => {
          setAuthView('forgot-password');
          setAuthError('');
        }}
        error={authError}
        isLoading={authLoading}
      />
    );
  }

  if (step === 'api-key-setup') {
    return (
      <div className="min-h-screen bg-[var(--bg-primary)] flex items-center justify-center p-4">
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-1/4 -left-1/4 w-96 h-96 bg-[#a80704]/10 rounded-full blur-3xl animate-float" />
          <div className="absolute bottom-1/4 -right-1/4 w-96 h-96 bg-[#a80704]/10 rounded-full blur-3xl animate-float" style={{ animationDelay: '2s' }} />
        </div>

        <div className="w-full max-w-md relative z-10 animate-scale-in">
          <div className="text-center mb-8">
            <div className="flex justify-center mb-6">
              <div className="icon-gradient-bg animate-pulse-glow">
                <Bot className="w-12 h-12 text-white" />
              </div>
            </div>
            <h1 className="text-3xl font-light gradient-text mb-3">
              One More Step
            </h1>
            <p className="text-[var(--text-secondary)] text-lg">
              Add your OpenAI API key to start building
            </p>
          </div>

          <UserProfile onApiKeySaved={handleApiKeySaved} />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[var(--bg-primary)] flex flex-col relative overflow-hidden">
      <a href="#main-content" className="skip-to-main">
        Skip to main content
      </a>

      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-0 left-0 w-full h-full">
          <div className="absolute top-1/4 -left-32 w-96 h-96 bg-[#a80704]/8 rounded-full blur-3xl" />
          <div className="absolute bottom-1/3 -right-32 w-[500px] h-[500px] bg-[#a80704]/6 rounded-full blur-3xl" />
          <div className="absolute top-2/3 left-1/3 w-64 h-64 bg-[#a80704]/5 rounded-full blur-2xl" />
        </div>
      </div>

      <Sidebar
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        currentView={currentView}
        onNavigate={setCurrentView}
      />

      <div className="lg:ml-64 flex flex-col min-h-screen relative z-10">
        <Header onMenuClick={() => setSidebarOpen(true)} showLogo />

        <main id="main-content" className="flex-1 pt-20" role="main">
          {currentView === 'home' && (
            <Hero onGetStarted={handleGetStarted} />
          )}

          {currentView === 'bot-builder' && (
            <div className="px-6 py-12">
              {step === 'form' && (
                <div className="max-w-4xl mx-auto">
                  <div className="mb-12 animate-fade-in-up">
                    <div className="flex items-center gap-4 mb-4">
                      <div className="icon-gradient-bg">
                        <Bot className="w-6 h-6 text-white" />
                      </div>
                      <div>
                        <h2 className="text-2xl font-light text-[var(--text-primary)]">
                          Configure Your Assistant
                        </h2>
                        <p className="text-[var(--text-secondary)]">
                          Set up your AI assistant's personality and knowledge base
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="animate-fade-in-up stagger-2">
                    <BotBuilderForm
                      onSubmit={handleFormSubmit}
                      error={error}
                      generatedPrompt={generatedPrompt}
                      onPromptUpdate={handlePromptUpdate}
                    />
                  </div>

                  {generatedPrompt && (
                    <div className="mt-12 text-center animate-fade-in-up">
                      <button
                        onClick={handleStartOver}
                        className="btn-secondary"
                      >
                        Create Another Assistant
                      </button>
                    </div>
                  )}
                </div>
              )}

              {step === 'processing' && (
                <div className="max-w-2xl mx-auto animate-scale-in">
                  <LoadingAnimation progress={progress} />
                </div>
              )}
            </div>
          )}

          {currentView === 'settings' && (
            <div className="px-6 py-12">
              <div className="max-w-2xl mx-auto">
                <div className="mb-8 animate-fade-in-up">
                  <h2 className="text-2xl font-light text-[var(--text-primary)] mb-2">
                    Settings
                  </h2>
                  <p className="text-[var(--text-secondary)]">
                    Manage your API key and account preferences
                  </p>
                </div>
                <div className="animate-fade-in-up">
                  <UserProfile onApiKeySaved={handleApiKeySaved} />
                </div>
              </div>
            </div>
          )}
        </main>

        <Footer />
      </div>

      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 lg:hidden transition-opacity duration-300"
          onClick={() => setSidebarOpen(false)}
        />
      )}
    </div>
  );
}

function App() {
  return (
    <ThemeProvider>
      <AppContent />
    </ThemeProvider>
  );
}

export default App;
