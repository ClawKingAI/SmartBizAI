import React, { useState, useEffect } from 'react';
import { X, Bot, Sparkles, LogOut, ExternalLink, HelpCircle, Home, Settings } from 'lucide-react';
import { getCurrentUser, signOut, getUserProfile } from '../utils/auth';
import type { UserProfile } from '../utils/auth';

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
  currentView?: string;
  onNavigate: (view: string) => void;
}

const Sidebar: React.FC<SidebarProps> = ({ isOpen, onClose, currentView = 'home', onNavigate }) => {
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);

  useEffect(() => {
    loadUserProfile();
  }, []);

  const loadUserProfile = async () => {
    const user = await getCurrentUser();
    if (user) {
      const profile = await getUserProfile(user.id);
      setUserProfile(profile);
    }
  };

  const handleLogout = async () => {
    await signOut();
    window.location.reload();
  };

  const handleNavigate = (view: string) => {
    onNavigate(view);
    onClose();
  };

  return (
    <>
      <div className={`fixed inset-y-0 left-0 z-50 w-64 transform transition-transform duration-300 ease-in-out lg:translate-x-0 ${
        isOpen ? 'translate-x-0' : '-translate-x-full'
      }`}>
        <div className="flex h-full flex-col bg-[var(--bg-secondary)] border-r border-[var(--border-color)]">
          <div className="flex items-center justify-between p-6 border-b border-[var(--border-color)] bg-[var(--bg-tertiary)]">
            <div className="flex items-center">
              <div className="w-10 h-10 flex items-center justify-center mr-3 rounded-full bg-[#a80704]">
                <Bot className="w-6 h-6 text-white" />
              </div>
              <div>
                <h2 className="text-lg font-semibold text-[var(--text-primary)]">Smart Business Assistant™</h2>
                <p className="text-xs text-[var(--text-muted)]">Builder</p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="lg:hidden p-2 rounded-xl text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-glass)] transition-all duration-300"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="p-6 border-b border-[var(--border-color)] bg-[var(--bg-tertiary)]">
            <div className="flex items-center">
              <div className="relative">
                <div className="w-12 h-12 rounded-full bg-[#a80704] flex items-center justify-center text-white font-bold text-xl border-2 border-[var(--border-color)] shadow-glow">
                  {userProfile?.username?.[0]?.toUpperCase() || 'U'}
                </div>
                <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-[#a80704] border-2 border-[var(--bg-secondary)] rounded-full shadow-glow"></div>
              </div>
              <div className="ml-3">
                <p className="text-sm font-medium text-[var(--text-primary)]">
                  {userProfile?.username.toUpperCase() || 'USER'}
                </p>
                <p className="text-xs text-[var(--text-muted)]">Premium User</p>
              </div>
            </div>
          </div>

          <nav className="flex-1 p-6 overflow-y-auto">
            <div className="space-y-2">
              <div className="mb-6">
                <h3 className="text-xs font-semibold text-[var(--text-muted)] uppercase tracking-wider mb-3">Navigation</h3>
                <div className="space-y-1">
                  <button
                    onClick={() => handleNavigate('home')}
                    className={`flex items-center w-full px-4 py-3 text-sm font-medium rounded-xl transition-all duration-300 ${
                      currentView === 'home'
                        ? 'text-[var(--text-primary)] bg-[#a80704]/30 border border-[var(--border-hover)] shadow-glow'
                        : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-glass)]'
                    }`}
                    aria-current={currentView === 'home' ? 'page' : undefined}
                  >
                    <Home className="w-4 h-4 mr-3" />
                    Home
                  </button>
                  <button
                    onClick={() => handleNavigate('bot-builder')}
                    className={`flex items-center w-full px-4 py-3 text-sm font-medium rounded-xl transition-all duration-300 ${
                      currentView === 'bot-builder'
                        ? 'text-[var(--text-primary)] bg-[#a80704]/30 border border-[var(--border-hover)] shadow-glow'
                        : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-glass)]'
                    }`}
                    aria-current={currentView === 'bot-builder' ? 'page' : undefined}
                  >
                    <Bot className="w-4 h-4 mr-3" />
                    AI Assistant Builder
                  </button>
                  <button
                    onClick={() => handleNavigate('settings')}
                    className={`flex items-center w-full px-4 py-3 text-sm font-medium rounded-xl transition-all duration-300 ${
                      currentView === 'settings'
                        ? 'text-[var(--text-primary)] bg-[#a80704]/30 border border-[var(--border-hover)] shadow-glow'
                        : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-glass)]'
                    }`}
                    aria-current={currentView === 'settings' ? 'page' : undefined}
                  >
                    <Settings className="w-4 h-4 mr-3" />
                    Settings
                  </button>
                </div>
              </div>

              <div className="mb-6">
                <h3 className="text-xs font-semibold text-[var(--text-muted)] uppercase tracking-wider mb-3">External Links</h3>
                <div className="space-y-1">
                  <a
                    href="https://www.visionaitools.com/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center px-4 py-3 text-sm font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-glass)] rounded-xl transition-all duration-300"
                    aria-label="Visit Vision AI Tools in a new window"
                  >
                    <Sparkles className="w-4 h-4 mr-3" />
                    Vision AI Tools
                    <ExternalLink className="w-3 h-3 ml-auto" />
                  </a>
                  <a
                    href="https://help.simplebotinstall.com/getting-started"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center px-4 py-3 text-sm font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-glass)] rounded-xl transition-all duration-300"
                    aria-label="Get help and support in a new window"
                  >
                    <HelpCircle className="w-4 h-4 mr-3" />
                    Help & Support
                    <ExternalLink className="w-3 h-3 ml-auto" />
                  </a>
                </div>
              </div>
            </div>
          </nav>

          <div className="p-6 border-t border-[var(--border-color)] bg-[var(--bg-tertiary)]">
            <button
              onClick={handleLogout}
              className="flex items-center w-full px-4 py-3 text-sm font-medium text-[#a80704] hover:text-[#8a0603] hover:bg-[var(--bg-glass)] rounded-xl transition-all duration-300"
            >
              <LogOut className="w-4 h-4 mr-3" />
              Sign Out
            </button>
          </div>
        </div>
      </div>
    </>
  );
};

export default Sidebar;
