import React, { useState, useEffect } from 'react';
import { Menu, LogOut, Sun, Moon, Bot } from 'lucide-react';
import { getCurrentUser, signOut, getUserProfile } from '../utils/auth';
import { useTheme } from '../contexts/ThemeContext';
import type { UserProfile } from '../utils/auth';

interface HeaderProps {
  onMenuClick: () => void;
  showLogo?: boolean;
}

const Header: React.FC<HeaderProps> = ({ onMenuClick, showLogo = false }) => {
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [scrolled, setScrolled] = useState(false);
  const { theme, toggleTheme } = useTheme();

  useEffect(() => {
    loadUserProfile();
  }, []);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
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

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${
        scrolled
          ? 'bg-[var(--bg-secondary)]/80 backdrop-blur-xl border-b border-[var(--border-color)] shadow-lg'
          : 'bg-transparent'
      }`}
    >
      <div className="max-w-7xl mx-auto px-6">
        <div className="flex items-center justify-between h-16 lg:h-20">
          <div className="flex items-center gap-4">
            <button
              onClick={onMenuClick}
              className="lg:hidden p-2 rounded-xl text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-glass)] transition-all duration-300"
              aria-label="Open menu"
            >
              <Menu className="w-6 h-6" />
            </button>

            {showLogo && (
              <>
                <div className={`lg:flex items-center gap-3 animate-fade-in-down transition-all duration-300 ${
                  scrolled ? 'flex' : 'hidden lg:flex'
                }`}>
                  <div className="w-10 h-10 flex items-center justify-center rounded-full bg-[#a80704]">
                    <Bot className="w-6 h-6 text-white" />
                  </div>
                  <span className="text-lg font-medium text-[var(--text-primary)]">
                    SBA Builder
                  </span>
                </div>
              </>
            )}
          </div>

          <div className="flex items-center gap-3">
            <a
              href="https://app.kingdomlife.site/login"
              target="_blank"
              rel="noopener noreferrer"
              className="hidden md:flex items-center gap-2 px-4 py-2 rounded-xl bg-[#a80704] text-white hover:bg-[#8a0603] transition-all duration-300 text-sm font-medium shadow-sm hover:shadow-md"
            >
              <Bot className="w-4 h-4" />
              Smart Business Assistants Login
            </a>

            <button
              onClick={toggleTheme}
              className="p-2.5 rounded-xl text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-glass)] transition-all duration-300 relative overflow-hidden group"
              aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
            >
              <div className="relative w-5 h-5">
                <Sun
                  className={`w-5 h-5 absolute inset-0 transition-all duration-500 ${
                    theme === 'dark'
                      ? 'opacity-100 rotate-0 scale-100'
                      : 'opacity-0 rotate-90 scale-0'
                  }`}
                />
                <Moon
                  className={`w-5 h-5 absolute inset-0 transition-all duration-500 ${
                    theme === 'light'
                      ? 'opacity-100 rotate-0 scale-100'
                      : 'opacity-0 -rotate-90 scale-0'
                  }`}
                />
              </div>
            </button>

            <div className="hidden sm:flex items-center gap-3 pl-3 border-l border-[var(--border-color)]">
              <div className="text-right">
                <p className="text-sm font-medium text-[var(--text-primary)]">
                  {userProfile?.username || 'User'}
                </p>
                <p className="text-xs text-[var(--text-muted)]">
                  SBA Builder
                </p>
              </div>
              <div className="relative group">
                <div className="w-10 h-10 rounded-full bg-[#a80704] flex items-center justify-center text-white font-medium text-sm border-2 border-[var(--border-color)] transition-all duration-300 group-hover:scale-110 group-hover:shadow-lg">
                  {userProfile?.username?.[0]?.toUpperCase() || 'U'}
                </div>
              </div>
            </div>

            <button
              onClick={handleLogout}
              className="p-2.5 rounded-xl text-[var(--text-secondary)] hover:text-[#BA2B2B] hover:bg-[var(--bg-glass)] transition-all duration-300"
              title="Logout"
              aria-label="Logout"
            >
              <LogOut className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
