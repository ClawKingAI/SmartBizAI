import React from 'react';
import { Bot, Sparkles, Zap, Shield } from 'lucide-react';

interface HeroProps {
  onGetStarted: () => void;
}

const Hero: React.FC<HeroProps> = ({ onGetStarted }) => {
  return (
    <section className="relative min-h-[90vh] flex items-center overflow-hidden">
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-1/4 -left-32 w-96 h-96 bg-[#a80704]/20 rounded-full blur-3xl animate-float" />
        <div
          className="absolute bottom-1/4 -right-32 w-[500px] h-[500px] bg-[#a80704]/15 rounded-full blur-3xl animate-float"
          style={{ animationDelay: '2s' }}
        />
        <div
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-[#a80704]/5 rounded-full blur-3xl"
        />
      </div>

      <div className="relative z-10 w-full max-w-7xl mx-auto px-6">
        <div className="grid lg:grid-cols-2 gap-16 items-center">
          <div className="order-2 lg:order-1">
            <div className="animate-fade-in-up">
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-[var(--border-color)] bg-[var(--bg-glass)] backdrop-blur-sm mb-8">
                <Sparkles className="w-4 h-4 text-[#D4A574]" />
                <span className="text-sm text-[var(--text-secondary)]">Powered by GPT-5</span>
              </div>
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-light text-[var(--text-primary)] mb-6 animate-fade-in-up stagger-1 leading-tight">
              Build Your
              <span className="block gradient-text font-normal">
                Smart Assistant
              </span>
            </h1>

            <p className="text-lg text-[var(--text-secondary)] mb-10 max-w-lg animate-fade-in-up stagger-2 leading-relaxed">
              Create intelligent AI assistants that understand your business, engage customers naturally, and drive growth effortlessly.
            </p>

            <div className="flex flex-wrap gap-4 animate-fade-in-up stagger-3">
              <button
                onClick={onGetStarted}
                className="btn-primary flex items-center gap-2 group"
              >
                <span>Get Started</span>
                <Zap className="w-4 h-4 transition-transform group-hover:rotate-12" />
              </button>
              <button className="btn-secondary">
                Learn More
              </button>
            </div>

            <div className="grid grid-cols-3 gap-8 mt-16 animate-fade-in-up stagger-4">
              <div className="text-center">
                <div className="text-3xl font-light gradient-text mb-1">99%</div>
                <div className="text-xs text-[var(--text-muted)] uppercase tracking-wider">Accuracy</div>
              </div>
              <div className="text-center">
                <div className="text-3xl font-light gradient-text mb-1">24/7</div>
                <div className="text-xs text-[var(--text-muted)] uppercase tracking-wider">Available</div>
              </div>
              <div className="text-center">
                <div className="text-3xl font-light gradient-text mb-1">5min</div>
                <div className="text-xs text-[var(--text-muted)] uppercase tracking-wider">Setup</div>
              </div>
            </div>
          </div>

          <div className="order-1 lg:order-2 flex justify-center lg:justify-end">
            <div className="relative animate-scale-in">
              <div className="absolute inset-0 bg-[#a80704]/30 rounded-[40px] blur-2xl animate-pulse-glow" />

              <div className="relative glass-card p-8 lg:p-12 max-w-md transform hover:scale-[1.02] transition-transform duration-500">
                <div className="absolute -top-6 -right-6 w-16 h-16 flex items-center justify-center rounded-full bg-[#a80704] shadow-xl animate-float">
                  <Bot className="w-8 h-8 text-white" />
                </div>

                <div className="space-y-6">
                  <div className="flex items-start gap-4 animate-fade-in-left stagger-1">
                    <div className="flex-shrink-0 w-10 h-10 rounded-full bg-[#a80704] flex items-center justify-center">
                      <Bot className="w-5 h-5 text-white" />
                    </div>
                    <div className="flex-1 bg-[var(--bg-tertiary)] rounded-2xl rounded-tl-none p-4">
                      <p className="text-sm text-[var(--text-primary)]">
                        Hello! I'm your Smart Business Assistant. How can I help you today?
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-4 justify-end animate-fade-in-right stagger-2">
                    <div className="flex-1 bg-[#a80704] rounded-2xl rounded-tr-none p-4">
                      <p className="text-sm text-white">
                        Tell me about your services
                      </p>
                    </div>
                    <div className="flex-shrink-0 w-10 h-10 rounded-full bg-[var(--bg-tertiary)] flex items-center justify-center text-[var(--text-primary)]">
                      U
                    </div>
                  </div>

                  <div className="flex items-start gap-4 animate-fade-in-left stagger-3">
                    <div className="flex-shrink-0 w-10 h-10 rounded-full bg-[#a80704] flex items-center justify-center">
                      <Bot className="w-5 h-5 text-white" />
                    </div>
                    <div className="flex-1 bg-[var(--bg-tertiary)] rounded-2xl rounded-tl-none p-4">
                      <p className="text-sm text-[var(--text-primary)]">
                        We offer AI-powered solutions for customer engagement, lead generation, and business automation...
                      </p>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-3 mt-6 pt-6 border-t border-[var(--border-color)]">
                  <Shield className="w-4 h-4 text-[#D4A574]" />
                  <span className="text-xs text-[var(--text-muted)]">Enterprise-grade security</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Hero;
