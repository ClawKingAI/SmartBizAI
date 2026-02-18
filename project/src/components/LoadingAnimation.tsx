import React from 'react';
import { Bot, Brain, Sparkles, Zap, Cpu, Globe, MessageSquare } from 'lucide-react';

interface LoadingAnimationProps {
  progress: string;
}

const LoadingAnimation: React.FC<LoadingAnimationProps> = ({ progress }) => {
  return (
    <div className="glass-card shadow-card p-8 text-center overflow-hidden relative animate-slide-up">
      {/* Animated Background */}
      <div className="absolute inset-0 bg-[#a80704]/10 opacity-60"></div>
      
      {/* Floating Particles */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute top-1/4 left-1/4 w-2 h-2 bg-primary-400 rounded-full animate-ping opacity-75"></div>
        <div className="absolute top-3/4 right-1/4 w-3 h-3 bg-secondary-400 rounded-full animate-ping opacity-50" style={{ animationDelay: '1s' }}></div>
        <div className="absolute top-1/2 left-3/4 w-1 h-1 bg-accent-400 rounded-full animate-ping opacity-60" style={{ animationDelay: '2s' }}></div>
      </div>

      <div className="relative z-10">
        {/* Central Loading Animation */}
        <div className="flex justify-center mb-8">
          <div className="relative">
            {/* Outer Ring */}
            <div className="w-32 h-32 border-4 border-primary-400/30 rounded-full animate-spin" style={{ animationDuration: '4s' }}></div>
            
            {/* Middle Ring */}
            <div className="absolute inset-3 w-26 h-26 border-4 border-secondary-400/30 rounded-full animate-spin" style={{ animationDuration: '3s', animationDirection: 'reverse' }}></div>
            
            {/* Inner Ring */}
            <div className="absolute inset-6 w-20 h-20 border-4 border-accent-400/30 rounded-full animate-spin"></div>
            
            {/* Center Icon */}
            <div className="absolute inset-0 flex items-center justify-center">
              <Bot className="w-16 h-16 text-white animate-pulse" />
            </div>
          </div>
        </div>

        {/* Floating Icons with Enhanced Animation */}
        <div className="absolute top-12 left-1/4 animate-float" style={{ animationDelay: '0.5s' }}>
          <div className="bg-accent-500/20 p-2 rounded-full border border-accent-400/30 backdrop-blur-sm">
            <Sparkles className="w-6 h-6 text-accent-400" />
          </div>
        </div>
        <div className="absolute top-16 right-1/4 animate-float" style={{ animationDelay: '1s' }}>
          <div className="bg-primary-500/20 p-2 rounded-full border border-primary-400/30 backdrop-blur-sm">
            <Zap className="w-5 h-5 text-primary-400" />
          </div>
        </div>
        <div className="absolute bottom-24 left-1/3 animate-float" style={{ animationDelay: '1.5s' }}>
          <div className="bg-secondary-500/20 p-2 rounded-full border border-secondary-400/30 backdrop-blur-sm">
            <Cpu className="w-5 h-5 text-secondary-400" />
          </div>
        </div>
        <div className="absolute bottom-20 right-1/3 animate-float" style={{ animationDelay: '2s' }}>
          <div className="bg-orange-500/20 p-2 rounded-full border border-orange-400/30 backdrop-blur-sm">
            <Globe className="w-4 h-4 text-orange-400" />
          </div>
        </div>
        <div className="absolute top-20 left-1/2 transform -translate-x-1/2 animate-float" style={{ animationDelay: '2.5s' }}>
          <div className="bg-red-500/20 p-2 rounded-full border border-red-400/30 backdrop-blur-sm">
            <MessageSquare className="w-4 h-4 text-red-400" />
          </div>
        </div>

        {/* Title */}
        <h2 className="text-3xl font-bold text-white mb-4">
          <span className="gradient-text">
            🚀 Crafting Your Smart Business Assistant™
          </span>
        </h2>

        {/* Progress Text */}
        <p className="text-white mb-8 text-lg font-medium">{progress}</p>

        {/* Animated Progress Bar */}
        <div className="w-full max-w-lg mx-auto mb-8">
          <div className="h-4 bg-white/10 rounded-full overflow-hidden shadow-inner backdrop-blur-sm">
            <div className="h-full bg-[#a80704] rounded-full shadow-sm animate-pulse"></div>
          </div>
        </div>

        {/* Enhanced Status Indicators */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-sm max-w-2xl mx-auto">
          <div className="flex items-center justify-center p-4 glass-card">
            <div className="w-4 h-4 bg-orange-400 rounded-full animate-pulse mr-3"></div>
            <div className="text-center">
              <div className="font-semibold text-white">Content Analysis</div>
              <div className="text-xs text-muted">Extracting knowledge</div>
            </div>
          </div>
          <div className="flex items-center justify-center p-4 glass-card">
            <div className="w-4 h-4 bg-primary-400 rounded-full animate-pulse mr-3" style={{ animationDelay: '0.5s' }}></div>
            <div className="text-center">
              <div className="font-semibold text-white">AI Processing</div>
              <div className="text-xs text-muted">Generating intelligence</div>
            </div>
          </div>
          <div className="flex items-center justify-center p-4 glass-card">
            <div className="w-4 h-4 bg-secondary-400 rounded-full animate-pulse mr-3" style={{ animationDelay: '1s' }}></div>
            <div className="text-center">
              <div className="font-semibold text-white">Optimization</div>
              <div className="text-xs text-muted">Finalizing prompt</div>
            </div>
          </div>
        </div>

        {/* Fun Facts */}
        <div className="mt-8 p-4 glass-card max-w-md mx-auto">
          <div className="flex items-center justify-center mb-2">
            <Sparkles className="w-5 h-5 mr-2 text-accent-400" />
            <span className="text-sm font-semibold text-white">AI Fact</span>
          </div>
          <p className="text-xs text-muted text-center">
            Your Smart Business Assistant™ is being trained with advanced natural language processing to understand context and provide intelligent responses!
          </p>
        </div>
      </div>
    </div>
  );
};

export default LoadingAnimation;