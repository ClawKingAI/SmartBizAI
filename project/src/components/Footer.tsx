import React from 'react';

const Footer: React.FC = () => {
  return (
    <footer className="border-t border-[var(--border-color)] bg-[var(--bg-secondary)]/80 backdrop-blur-xl">
      <div className="max-w-7xl mx-auto px-6 py-3">
        <div className="flex items-center justify-between text-xs text-[var(--text-muted)]">
          <span>Smart Business Assistant</span>
          <div className="flex items-center gap-6">
            <a
              href="https://ai.kingdomlife.site/1"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[var(--text-secondary)] transition-colors"
            >
              Company
            </a>
            <a
              href="https://help.simplebotinstall.com/getting-started"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[var(--text-secondary)] transition-colors"
            >
              Product
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
