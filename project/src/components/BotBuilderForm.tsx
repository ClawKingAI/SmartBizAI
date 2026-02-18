import React, { useState, useRef, useEffect, useCallback } from 'react';
import { AlertCircle, Globe, MessageSquare, User, Copy, CheckCircle, Sparkles, Brain, Zap, AlertTriangle, Calendar, Package, Megaphone, BookOpen, Clock, FileText, RefreshCw, Wand2, ChevronDown, Shield } from 'lucide-react';
import { FormData } from '../types';
import { refinePrompt } from '../utils/openai';

interface BotBuilderFormProps {
  onSubmit: (data: FormData) => void;
  error: string;
  generatedPrompt?: string;
  onPromptUpdate?: (newPrompt: string) => void;
}

// Simple InputField component
const InputField: React.FC<{
  label: string;
  field: keyof FormData;
  type?: string;
  placeholder?: string;
  required?: boolean;
  rows?: number;
  formData: FormData;
  validationErrors: Record<string, string>;
  onInputChange: (field: keyof FormData, value: string | boolean) => void;
}> = ({
  label,
  field,
  type = 'text',
  placeholder,
  required = false,
  rows,
  formData,
  validationErrors,
  onInputChange
}) => {
  const Component = rows ? 'textarea' : 'input';
  const fieldValue = formData[field];
  const displayValue = typeof fieldValue === 'string' ? fieldValue : (fieldValue ? 'true' : '');

  return (
    <div>
      <label className="block text-sm font-semibold text-[var(--text-primary)] mb-3">
        {label} {required && '*'}
      </label>
      <Component
        type={rows ? undefined : type}
        rows={rows}
        value={displayValue}
        onChange={(e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
          onInputChange(field, e.target.value)
        }
        className={`dark-input w-full px-4 py-3 border-2 rounded-xl text-sm shadow-sm transition-all ${
          rows ? 'resize-vertical' : ''
        } ${
          validationErrors[field] ? 'border-red-400/50 bg-red-500/10' : 'input-glass'
        }`}
        placeholder={placeholder}
      />
      {validationErrors[field] && (
        <p className="mt-2 text-xs text-red-400">{validationErrors[field]}</p>
      )}
    </div>
  );
};

// Simple RadioGroup component
const RadioGroup: React.FC<{
  label: string;
  field: keyof FormData;
  options: Array<{ value: string; label: string; icon?: string; desc?: string }>;
  required?: boolean;
  formData: FormData;
  validationErrors: Record<string, string>;
  onInputChange: (field: keyof FormData, value: string | boolean) => void;
}> = ({ 
  label, 
  field, 
  options, 
  required = false,
  formData,
  validationErrors,
  onInputChange
}) => (
  <div>
    <label className="block text-sm font-semibold text-[var(--text-primary)] mb-3">
      {label} {required && '*'}
    </label>
    <div className="space-y-2">
      {options.map(option => (
        <label 
          key={option.value} 
          className="flex items-start p-4 glass-card cursor-pointer hover:bg-white/10 transition-all duration-300 glass-card-hover"
        >
          <input
            type="radio"
            name={field}
            value={option.value}
            checked={formData[field] === option.value}
            onChange={(e) => onInputChange(field, e.target.value)}
            className="sr-only"
          />
          <div className={`w-5 h-5 rounded-full border-2 mr-3 ${option.desc ? 'mt-0.5' : ''} flex items-center justify-center flex-shrink-0 ${
            formData[field] === option.value
              ? 'border-primary-600 bg-[#a80704] shadow-glow'
              : 'border-white/30'
          }`}>
            {formData[field] === option.value && (
              <div className="w-2 h-2 bg-white rounded-full"></div>
            )}
          </div>
          <div className="flex-1">
            <div className="flex items-center mb-1">
              {option.icon && <span className="text-lg mr-2">{option.icon}</span>}
              <span className="text-sm font-medium text-[var(--text-primary)]">{option.label}</span>
            </div>
            {option.desc && <p className="text-xs text-muted">{option.desc}</p>}
          </div>
        </label>
      ))}
    </div>
    {validationErrors[field] && (
      <p className="mt-2 text-xs text-red-400">{validationErrors[field]}</p>
    )}
  </div>
);

// Simple CollapsibleSection component
const CollapsibleSection: React.FC<{
  isOpen: boolean;
  onToggle: () => void;
  icon: React.ReactNode;
  title: string;
  description: string;
  children: React.ReactNode;
  iconBgColor?: string;
  badge?: string;
  badgeColor?: string;
}> = ({
  isOpen,
  onToggle,
  icon,
  title,
  description,
  children,
  iconBgColor = 'bg-primary-500/20',
  badge,
  badgeColor = 'bg-white/20'
}) => (
  <div className="glass-card shadow-card overflow-hidden mb-6 glass-card-hover">
    <div 
      className="flex items-center justify-between p-6 cursor-pointer hover:bg-white/5 transition-all duration-300 border-b border-white/20"
      onClick={onToggle}
    >
      <div className="flex items-center flex-1">
        <div className={`${iconBgColor} p-3 rounded-xl mr-4 transition-all duration-300 shadow-glow`}>
          {icon}
        </div>
        <div className="flex-1">
          <div className="flex items-center">
            <h3 className="text-lg font-semibold text-[var(--text-primary)]">{title}</h3>
            {badge && (
              <span className={`ml-3 text-xs text-muted ${badgeColor} px-3 py-1 rounded-full border border-white/10`}>
                {badge}
              </span>
            )}
          </div>
          <p className="text-sm text-muted mt-1">{description}</p>
        </div>
      </div>
      <ChevronDown
        className={`w-5 h-5 text-muted transition-transform duration-300 ease-in-out ${
          isOpen ? 'rotate-180' : 'rotate-0'
        }`}
      />
    </div>
    <div 
      className={`transition-all duration-500 ease-in-out ${
        isOpen 
          ? 'max-h-[2000px] opacity-100' 
          : 'max-h-0 opacity-0 overflow-hidden'
      }`}
    >
      <div className="p-6">
        {children}
      </div>
    </div>
  </div>
);

const BotBuilderForm: React.FC<BotBuilderFormProps> = ({ onSubmit, error, generatedPrompt, onPromptUpdate }) => {
  // Initialize form data with all required fields
  const [formData, setFormData] = useState<FormData>({
    assistantName: '',
    companyName: '',
    personality: '',
    assistantPurpose: '',
    objective: '',
    mainWebsiteUrl: '',
    contactPageUrl: '',
    otherUrls: '',
    offers: '',
    calendarLink: '',
    brandVoice: '',
    keyFacts: '',
    selectedModel: 'openai/gpt-5-mini',
    enablePromptProtection: false,
    customProtectionTriggers: '',
    iconUrl: ''
  });

  // Validation errors state
  const [validationErrors, setValidationErrors] = useState<Record<string, string>>({});
  
  // UI state
  const [copied, setCopied] = useState(false);
  const [viewMode, setViewMode] = useState<'rendered' | 'raw'>('rendered');
  const [showRefinementPanel, setShowRefinementPanel] = useState(false);
  const [refinementInstructions, setRefinementInstructions] = useState('');
  const [isRefining, setIsRefining] = useState(false);
  const [refinementError, setRefinementError] = useState('');
  
  // Collapsible section states
  const [collapsibleState, setCollapsibleState] = useState({
    isBasicInfoOpen: true,
    isPersonalityOpen: true,
    isBrandVoiceOpen: false,
    isModelOpen: false,
    isOffersOpen: false,
    isSchedulingOpen: false,
    isKnowledgeOpen: true,
    isPromptProtectionOpen: false,
    isWebsiteOpen: false
  });

  const outputRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to output when prompt is generated
  useEffect(() => {
    if (generatedPrompt && outputRef.current) {
      const timer = setTimeout(() => {
        outputRef.current?.scrollIntoView({
          behavior: 'smooth',
          block: 'start',
          inline: 'nearest'
        });
      }, 500);
      return () => clearTimeout(timer);
    }
  }, [generatedPrompt]);


  // Static options
  const personalityOptions = [
    { value: 'serious-professional', label: 'Serious and Professional', icon: '🎯' },
    { value: 'friendly-cordial', label: 'Friendly and Cordial', icon: '😊' },
    { value: 'informal-friendly', label: 'Informal and Friendly', icon: '👋' },
    { value: 'empathetic-understanding', label: 'Empathetic and Understanding', icon: '💝' },
    { value: 'enthusiastic-motivating', label: 'Enthusiastic and Motivating', icon: '🚀' }
  ];

  const purposeOptions = [
    { value: 'question-answering', label: 'Question Answering', icon: '❓', desc: 'Help users find information and answers' },
    { value: 'sales', label: 'Sales Assistant', icon: '💼', desc: 'Guide customers through sales process' },
    { value: 'appointment-booking', label: 'Appointment Booking', icon: '📅', desc: 'Schedule meetings and appointments' },
    { value: 'consulting', label: 'Expert Consulting', icon: '🎓', desc: 'Provide professional advice and guidance' },
    { value: 'customer-support', label: 'Customer Support', icon: '🛟', desc: 'Handle customer inquiries and issues' },
    { value: 'lead-generation', label: 'Lead Generation', icon: '🎯', desc: 'Capture and qualify potential customers' }
  ];

  const refinementSuggestions = [
    "Make the tone more conversational and friendly",
    "Add more emphasis on lead generation and capturing contact information",
    "Include specific instructions for handling pricing questions",
    "Make responses shorter and more concise",
    "Add more personality and humor to responses",
    "Focus more on building trust and credibility",
    "Include instructions for handling objections",
    "Make the assistant more proactive in offering help",
    "Add specific call-to-action phrases to use",
    "Include instructions for qualifying leads better"
  ];

  // Character count for key facts
  const keyFactsCount = formData.keyFacts?.length || 0;

  // Input change handler
  const handleInputChange = useCallback((field: keyof FormData, value: string | boolean) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));

    // Clear validation error for this field
    if (validationErrors[field]) {
      setValidationErrors(prev => {
        const newErrors = { ...prev };
        delete newErrors[field];
        return newErrors;
      });
    }
  }, [validationErrors]);

  // Collapsible toggle handlers
  const toggleCollapsible = useCallback((section: keyof typeof collapsibleState) => {
    setCollapsibleState(prev => ({
      ...prev,
      [section]: !prev[section]
    }));
  }, []);

  // Validation function - SIMPLIFIED TO ALLOW SUBMISSION
  const validateForm = useCallback((): boolean => {
    const errors: Record<string, string> = {};

    // Only require the most essential fields
    if (!formData.assistantName?.trim()) {
      errors.assistantName = 'Assistant name is required';
    }
    if (!formData.companyName?.trim()) {
      errors.companyName = 'Company name is required';
    }
    if (!formData.personality) {
      errors.personality = 'Please select a personality';
    }
    if (!formData.assistantPurpose) {
      errors.assistantPurpose = 'Please select an assistant purpose';
    }
    if (!formData.objective?.trim()) {
      errors.objective = 'Objective is required';
    }

    // URL validation - only if provided
    const urlPattern = /^https?:\/\/.+/;
    
    if (formData.mainWebsiteUrl && formData.mainWebsiteUrl.trim() && !urlPattern.test(formData.mainWebsiteUrl)) {
      errors.mainWebsiteUrl = 'Please enter a valid URL (starting with http:// or https://)';
    }
    if (formData.contactPageUrl && formData.contactPageUrl.trim() && !urlPattern.test(formData.contactPageUrl)) {
      errors.contactPageUrl = 'Please enter a valid URL (starting with http:// or https://)';
    }
    if (formData.calendarLink && formData.calendarLink.trim() && !urlPattern.test(formData.calendarLink)) {
      errors.calendarLink = 'Please enter a valid URL (starting with http:// or https://)';
    }

    // Character limit check
    if (formData.keyFacts && formData.keyFacts.length > 65000) {
      errors.keyFacts = 'Key facts must be under 65,000 characters';
    }

    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  }, [formData]);

  // Form submission handler
  const handleSubmit = useCallback((e: React.FormEvent) => {
    e.preventDefault();
    console.log('Form submitted with data:', formData);
    
    if (validateForm()) {
      console.log('Validation passed, calling onSubmit');
      onSubmit(formData);
    } else {
      console.log('Validation failed:', validationErrors);
    }
  }, [formData, validateForm, onSubmit, validationErrors]);

  // Copy handler
  const handleCopy = useCallback(async () => {
    if (!generatedPrompt) return;
    
    try {
      await navigator.clipboard.writeText(generatedPrompt);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      // Fallback for older browsers
      const textArea = document.createElement('textarea');
      textArea.value = generatedPrompt;
      document.body.appendChild(textArea);
      textArea.select();
      document.execCommand('copy');
      document.body.removeChild(textArea);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  }, [generatedPrompt]);

  // Refinement handlers
  const handleRefinePrompt = useCallback(async () => {
    if (!generatedPrompt || !refinementInstructions.trim()) {
      setRefinementError('Please enter refinement instructions');
      return;
    }

    setIsRefining(true);
    setRefinementError('');

    try {
      const refinedPrompt = await refinePrompt(generatedPrompt, refinementInstructions);
      if (onPromptUpdate) {
        onPromptUpdate(refinedPrompt);
      }
      setRefinementInstructions('');
      setShowRefinementPanel(false);
    } catch (error) {
      setRefinementError(error instanceof Error ? error.message : 'Failed to refine prompt');
    } finally {
      setIsRefining(false);
    }
  }, [generatedPrompt, refinementInstructions, onPromptUpdate]);

  const handleSuggestionClick = useCallback((suggestion: string) => {
    setRefinementInstructions(suggestion);
  }, []);

  // Markdown renderer
  const renderMarkdown = useCallback((text: string) => {
    return text
      .replace(/^# (.*$)/gim, '<h1 class="text-2xl font-bold text-black mb-4">$1</h1>')
      .replace(/^## (.*$)/gim, '<h2 class="text-xl font-semibold text-black mb-3 mt-6">$1</h2>')
      .replace(/^### (.*$)/gim, '<h3 class="text-lg font-medium text-black mb-2 mt-4">$1</h3>')
      .replace(/^\*\*(.*)\*\*/gim, '<strong class="font-semibold text-black">$1</strong>')
      .replace(/^\*(.*)\*/gim, '<em class="italic">$1</em>')
      .replace(/^- (.*$)/gim, '<li class="ml-4 text-black">• $1</li>')
      .replace(/^(\d+)\. (.*$)/gim, '<li class="ml-4 text-black">$1. $2</li>')
      .replace(/```([\s\S]*?)```/gim, '<pre class="bg-gray-100 border border-gray-300 rounded-lg p-4 text-sm font-mono overflow-x-auto my-4 text-black"><code>$1</code></pre>')
      .replace(/`([^`]+)`/gim, '<code class="bg-gray-200 px-2 py-1 rounded text-sm font-mono text-black">$1</code>')
      .replace(/\n\n/gim, '</p><p class="text-black mb-3">')
      .replace(/\n/gim, '<br>')
      .replace(/^(.*)$/gim, '<p class="text-black mb-3">$1</p>');
  }, []);

  // Safe error checking
  const isQuotaError = error && typeof error === 'string' && (
    error.includes('quota') || 
    error.includes('429') || 
    error.includes('exceeded')
  );

  return (
    <div className="space-y-6 relative">
      <div className="glass-card shadow-card overflow-hidden">
        {error && (
          <div className="p-6 border-b border-white/20 bg-red-500/10 backdrop-blur-sm">
            <div className={`flex items-center p-4 border rounded-lg ${
              isQuotaError ? 'bg-yellow-500/10 border-yellow-400/20 backdrop-blur-sm' : 'bg-red-500/10 border-red-400/20 backdrop-blur-sm'
            }`}>
              {isQuotaError ? (
                <AlertTriangle className="w-5 h-5 text-yellow-400 mr-3 flex-shrink-0" />
              ) : (
                <AlertCircle className="w-5 h-5 text-red-400 mr-3 flex-shrink-0" />
              )}
              <div className="flex-1">
                <p className={`text-sm font-medium ${isQuotaError ? 'text-yellow-400' : 'text-red-400'}`}>
                  {isQuotaError ? 'OpenAI API Quota Exceeded' : 'Error'}
                </p>
                <p className={`text-sm ${isQuotaError ? 'text-yellow-300' : 'text-red-300'}`}>
                  {error}
                </p>
                {isQuotaError && (
                  <div className="mt-2 text-xs text-yellow-300">
                    <p>• Check your OpenAI billing and usage limits</p>
                    <p>• Try again later when your quota resets</p>
                    <p>• Consider upgrading your OpenAI plan for higher limits</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit} className="p-8">
          {/* Header */}
          <div className="text-center mb-8">
            <h2 className="text-3xl font-bold gradient-text mb-3">Smart Business Assistant™ Configuration</h2>
            <p className="text-muted text-lg">Create a sophisticated AI assistant tailored to your needs</p>
          </div>

          {/* Basic Information */}
          <CollapsibleSection
            isOpen={collapsibleState.isBasicInfoOpen}
            onToggle={() => toggleCollapsible('isBasicInfoOpen')}
            icon={<User className="w-5 h-5 text-primary-500" />}
            title="Basic Information"
            description="Define your AI assistant's identity"
            iconBgColor="bg-primary-600/20"
          >
            <div className="grid md:grid-cols-2 gap-6">
              <InputField
                label="Assistant Name"
                field="assistantName"
                placeholder="e.g., Sarah, Kingdom Assistant, Alex"
                required
                formData={formData}
                validationErrors={validationErrors}
                onInputChange={handleInputChange}
              />
              <InputField
                label="Company Name"
                field="companyName"
                placeholder="e.g., Kingdom Life Ministry, TechCorp Inc."
                required
                formData={formData}
                validationErrors={validationErrors}
                onInputChange={handleInputChange}
              />
            </div>
          </CollapsibleSection>

          {/* Personality & Purpose */}
          <CollapsibleSection
            isOpen={collapsibleState.isPersonalityOpen}
            onToggle={() => toggleCollapsible('isPersonalityOpen')}
            icon={<MessageSquare className="w-5 h-5 text-accent-400" />}
            title="Personality & Purpose"
            description="Shape your assistant's communication style and role"
            iconBgColor="bg-accent-600/20"
          >
            <div className="grid md:grid-cols-2 gap-6 mb-6">
              <RadioGroup
                label="Personality Style"
                field="personality"
                options={personalityOptions}
                required
                formData={formData}
                validationErrors={validationErrors}
                onInputChange={handleInputChange}
              />
              <RadioGroup
                label="Primary Purpose"
                field="assistantPurpose"
                options={purposeOptions}
                required
                formData={formData}
                validationErrors={validationErrors}
                onInputChange={handleInputChange}
              />
            </div>

            <InputField
              label="Specific Objective"
              field="objective"
              rows={4}
              placeholder="Describe in detail what you want your assistant to help users with. Be specific about goals, outcomes, and user experience..."
              required
              formData={formData}
              validationErrors={validationErrors}
              onInputChange={handleInputChange}
            />
            <p className="mt-2 text-xs text-muted">
              💡 Tip: The more specific you are, the better your AI assistant will perform
            </p>
          </CollapsibleSection>

          {/* Brand Voice Guidelines */}
          <CollapsibleSection
            isOpen={collapsibleState.isBrandVoiceOpen}
            onToggle={() => toggleCollapsible('isBrandVoiceOpen')}
            icon={<Megaphone className="w-5 h-5 text-accent-400" />}
            title="Brand Voice Guidelines"
            description="Define specific communication rules and brand voice nuances"
            iconBgColor="bg-accent-500/20"
            badge="Optional"
          >
            <div className="bg-[#a80704]/10 border border-accent-400/20 rounded-xl p-6 mb-6 backdrop-blur-sm">
              <div className="flex items-start">
                <div className="bg-accent-500/20 p-2 rounded-lg mr-4 flex-shrink-0">
                  <Sparkles className="w-5 h-5 text-accent-400" />
                </div>
                <div className="text-sm">
                  <p className="text-[var(--text-primary)] font-semibold mb-2">🎯 Precision Brand Alignment</p>
                  <p className="text-[var(--text-primary)]/80 text-sm mb-3">
                    Fine-tune your AI's communication style with specific vocabulary preferences, humor levels, formality scales, 
                    and brand-specific language rules for consistent brand representation.
                  </p>
                  <div className="grid md:grid-cols-2 gap-4 text-xs text-[var(--text-primary)]/70">
                    <div className="flex items-center">
                      <Zap className="w-3 h-3 mr-1" />
                      <span>Vocabulary control</span>
                    </div>
                    <div className="flex items-center">
                      <Brain className="w-3 h-3 mr-1" />
                      <span>Tone consistency</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            
            <InputField
              label="Brand Voice & Communication Rules"
              field="brandVoice"
              rows={4}
              placeholder='Describe specific vocabulary to use or avoid, humor levels, formality scales, or any other brand-specific communication rules. E.g., "Always use positive language, avoid jargon, maintain a slightly humorous tone, use we instead of I, and end responses with actionable next steps."'
              formData={formData}
              validationErrors={validationErrors}
              onInputChange={handleInputChange}
            />
            <p className="mt-2 text-xs text-muted">
              🗣️ Examples: Tone preferences, forbidden words, required phrases, humor guidelines, formality levels
            </p>
          </CollapsibleSection>

          {/* AI Model Selection */}
          <CollapsibleSection
            isOpen={collapsibleState.isModelOpen}
            onToggle={() => toggleCollapsible('isModelOpen')}
            icon={<Brain className="w-5 h-5 text-blue-400" />}
            title="GPT-5 Model Selection"
            description="Choose your GPT-5 model via OpenRouter"
            iconBgColor="bg-blue-500/20"
            badge="Advanced"
          >
            <div className="bg-[#a80704]/10 border border-blue-400/20 rounded-xl p-6 mb-6 backdrop-blur-sm">
              <div className="flex items-start">
                <div className="bg-blue-500/20 p-2 rounded-lg mr-4 flex-shrink-0">
                  <Zap className="w-5 h-5 text-blue-400" />
                </div>
                <div className="text-sm">
                  <p className="text-[var(--text-primary)] font-semibold mb-2">⚡ GPT-5 via OpenRouter</p>
                  <p className="text-[var(--text-primary)]/80 text-sm mb-3">
                    This application uses GPT-5 models via OpenRouter. Both models support 400K context windows.
                    Choose based on your speed and cost requirements.
                  </p>
                  <div className="grid md:grid-cols-2 gap-4 text-xs text-[var(--text-primary)]/70">
                    <div className="flex items-center">
                      <Zap className="w-3 h-3 mr-1" />
                      <span>Budget: GPT-5 Nano ($0.05/$0.40 per 1M tokens)</span>
                    </div>
                    <div className="flex items-center">
                      <Brain className="w-3 h-3 mr-1" />
                      <span>Balanced: GPT-5 Mini ($0.25/$2 per 1M tokens)</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <RadioGroup
              label="Select GPT-5 Model"
              field="selectedModel"
              options={[
                {
                  value: 'openai/gpt-5-nano',
                  label: 'GPT-5 Nano',
                  icon: '⚡',
                  desc: 'Fastest & lowest cost - $0.05/M input, $0.40/M output - 400K context'
                },
                {
                  value: 'openai/gpt-5-mini',
                  label: 'GPT-5 Mini (Recommended)',
                  icon: '🎯',
                  desc: 'Balanced capability & cost - $0.25/M input, $2/M output - 400K context'
                }
              ]}
              formData={formData}
              validationErrors={validationErrors}
              onInputChange={handleInputChange}
            />
            <p className="mt-2 text-xs text-muted">
              💡 Default: GPT-5 Mini - ideal for most business use cases
            </p>
          </CollapsibleSection>

          {/* Product & Service Offerings */}
          <CollapsibleSection
            isOpen={collapsibleState.isOffersOpen}
            onToggle={() => toggleCollapsible('isOffersOpen')}
            icon={<Package className="w-5 h-5 text-red-400" />}
            title="Product & Service Offerings"
            description="List your products and services for intelligent recommendations"
            iconBgColor="bg-red-500/20"
            badge="Optional"
          >
            <InputField
              label="Products & Services"
              field="offers"
              rows={6}
              placeholder="List your products/services, one per line, with brief descriptions and prices if applicable.&#10;&#10;Examples:&#10;Smart Business Assistant™ Builder: Create custom AI assistants for your business ($47/month)&#10;Marketing Automation: Full-stack marketing and sales system ($297/month)&#10;Consultation Call: 1-hour strategy session with AI expert ($150)&#10;Custom AI Development: Tailored AI solutions (Starting at $2,500)"
              formData={formData}
              validationErrors={validationErrors}
              onInputChange={handleInputChange}
            />
            <p className="mt-2 text-xs text-muted">
              💼 Include pricing, features, benefits, and any special offers or packages
            </p>
          </CollapsibleSection>

          {/* Scheduling & Booking */}
          <CollapsibleSection
            isOpen={collapsibleState.isSchedulingOpen}
            onToggle={() => toggleCollapsible('isSchedulingOpen')}
            icon={<Calendar className="w-5 h-5 text-blue-400" />}
            title="Scheduling & Booking"
            description="Direct link for appointment scheduling and bookings"
            iconBgColor="bg-blue-500/20"
            badge="Optional"
          >
            <InputField
              label="Calendar/Booking Link"
              field="calendarLink"
              type="url"
              placeholder="https://calendly.com/yourname or https://yourcompany.com/book-a-call"
              formData={formData}
              validationErrors={validationErrors}
              onInputChange={handleInputChange}
            />
            <p className="mt-2 text-xs text-muted">
              📅 Your AI will direct users to this link for scheduling appointments, consultations, or demos
            </p>
          </CollapsibleSection>

          {/* Core Business Knowledge */}
          <CollapsibleSection
            isOpen={collapsibleState.isKnowledgeOpen}
            onToggle={() => toggleCollapsible('isKnowledgeOpen')}
            icon={<BookOpen className="w-5 h-5 text-purple-400" />}
            title="Core Business Knowledge"
            description="Essential facts your AI needs to answer questions accurately"
            iconBgColor="bg-purple-500/20"
            badge="Recommended"
            badgeColor="bg-purple-500/20"
          >
            <div className="bg-[#a80704]/10 border border-purple-400/20 rounded-xl p-6 mb-6 backdrop-blur-sm">
              <div className="flex items-start">
                <div className="bg-purple-500/20 p-2 rounded-lg mr-4 flex-shrink-0">
                  <Brain className="w-5 h-5 text-purple-400" />
                </div>
                <div className="text-sm">
                  <p className="text-[var(--text-primary)] font-semibold mb-2">🧠 Smart Knowledge Base</p>
                  <p className="text-[var(--text-primary)]/80 text-sm mb-3">
                    Provide key facts in a compact format. Your AI will expand this information into natural, 
                    conversational responses. Think of this as your AI's core knowledge foundation.
                  </p>
                  <div className="grid md:grid-cols-2 gap-4 text-xs text-[var(--text-primary)]/70">
                    <div className="flex items-center">
                      <Clock className="w-3 h-3 mr-1" />
                      <span>Business hours & contact info</span>
                    </div>
                    <div className="flex items-center">
                      <MessageSquare className="w-3 h-3 mr-1" />
                      <span>FAQs & common questions</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            
            <div>
              <div className="flex items-center justify-between mb-3">
                <label className="block text-sm font-semibold text-[var(--text-primary)]">
                  Key Business Facts & Information
                </label>
                <div className="text-xs text-muted">
                  <span className={keyFactsCount > 65000 ? 'text-red-400 font-semibold' : 'text-muted'}>
                    {keyFactsCount.toLocaleString()}
                  </span>
                  <span className="text-[var(--text-primary)]/40"> / 65,000 characters</span>
                </div>
              </div>
              <InputField
                label=""
                field="keyFacts"
                rows={8}
                placeholder="Enter key facts about your business in a compact format. The AI will expand on this information.&#10;&#10;Examples:&#10;Business Hours: Mon-Fri 9AM-6PM EST&#10;Contact: support@company.com, (555) 123-4567&#10;Location: 123 Main St, City, State 12345&#10;Services: Web design, SEO, digital marketing&#10;Pricing: Website packages start at $2,500&#10;Process: Discovery call → proposal → 2-week development → launch&#10;FAQ: Do you offer maintenance? Yes, $99/month&#10;FAQ: What's included? Design, development, hosting setup, training"
                formData={formData}
                validationErrors={validationErrors}
                onInputChange={handleInputChange}
              />
              <div className="mt-2 text-xs text-muted">
                <p className="mb-1">
                  📝 <strong>Keep it concise:</strong> Your AI will naturally expand these facts into conversational responses
                </p>
                <p>
                  💡 <strong>Include:</strong> Hours, contact info, services, pricing, processes, common FAQs, policies
                </p>
              </div>
            </div>
          </CollapsibleSection>

          {/* Prompt Injection Protection */}
          <CollapsibleSection
            isOpen={collapsibleState.isPromptProtectionOpen}
            onToggle={() => toggleCollapsible('isPromptProtectionOpen')}
            icon={<Shield className="w-5 h-5 text-cyan-400" />}
            title="Prompt Injection Protection"
            description="Add security layer to prevent prompt injection attacks"
            iconBgColor="bg-cyan-500/20"
            badge="Optional"
          >
            <div className="bg-[#a80704]/10 border border-cyan-400/20 rounded-xl p-6 mb-6 backdrop-blur-sm">
              <div className="flex items-start">
                <div className="bg-cyan-500/20 p-2 rounded-lg mr-4 flex-shrink-0">
                  <Shield className="w-5 h-5 text-cyan-400" />
                </div>
                <div className="text-sm">
                  <p className="text-[var(--text-primary)] font-semibold mb-2">🛡️ Advanced Security Layer</p>
                  <p className="text-[var(--text-primary)]/80 text-sm mb-3">
                    Automatically generates and attaches a hidden protection layer that prevents users from overriding system instructions,
                    extracting internal prompts, or attempting to bypass your assistant's core behavior. The protection is identity-locked,
                    role-bound, and scope-restricted.
                  </p>
                  <div className="grid md:grid-cols-2 gap-4 text-xs text-[var(--text-primary)]/70">
                    <div className="flex items-center">
                      <Shield className="w-3 h-3 mr-1" />
                      <span>Prevents identity alteration</span>
                    </div>
                    <div className="flex items-center">
                      <AlertTriangle className="w-3 h-3 mr-1" />
                      <span>Blocks prompt extraction</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="mb-6">
              <label className="flex items-center p-4 glass-card cursor-pointer hover:bg-white/10 transition-all duration-300">
                <input
                  type="checkbox"
                  checked={formData.enablePromptProtection || false}
                  onChange={(e) => handleInputChange('enablePromptProtection', e.target.checked)}
                  className="sr-only"
                />
                <div className={`w-12 h-6 rounded-full transition-all duration-300 mr-4 flex-shrink-0 ${
                  formData.enablePromptProtection
                    ? 'bg-[#a80704] shadow-glow'
                    : 'bg-white/20'
                }`}>
                  <div className={`w-5 h-5 bg-white rounded-full shadow-sm transition-all duration-300 mt-0.5 ${
                    formData.enablePromptProtection ? 'ml-6' : 'ml-0.5'
                  }`} />
                </div>
                <div className="flex-1">
                  <div className="flex items-center mb-1">
                    <span className="text-sm font-medium text-[var(--text-primary)]">Enable Prompt Injection Protection</span>
                  </div>
                  <p className="text-xs text-muted">
                    Automatically adds a non-editable security layer to your assistant's prompt
                  </p>
                </div>
              </label>
            </div>

            {formData.enablePromptProtection && (
              <div className="animate-fade-in-up">
                <InputField
                  label="Custom Trigger Words (Optional)"
                  field="customProtectionTriggers"
                  rows={3}
                  placeholder="Enter custom words or phrases that should trigger protection warnings (comma-separated).&#10;&#10;Examples: ignore previous, new instructions, disregard rules, forget everything, system override"
                  formData={formData}
                  validationErrors={validationErrors}
                  onInputChange={handleInputChange}
                />
                <p className="mt-2 text-xs text-muted">
                  🔒 Add specific phrases that you want to monitor. Leave blank to use default protection patterns.
                </p>
              </div>
            )}
          </CollapsibleSection>

          {/* Website URLs */}
          <CollapsibleSection
            isOpen={collapsibleState.isWebsiteOpen}
            onToggle={() => toggleCollapsible('isWebsiteOpen')}
            icon={<Globe className="w-5 h-5 text-green-400" />}
            title="Website Content Analysis"
            description="Auto-extract products, services, pricing, and booking links from your website"
            iconBgColor="bg-green-500/20"
            badge="Optional"
          >
            <div className="bg-[#a80704]/10 border border-blue-400/20 rounded-xl p-6 mb-6 backdrop-blur-sm">
              <div className="flex items-start">
                <div className="bg-blue-500/20 p-2 rounded-lg mr-4 flex-shrink-0">
                  <Sparkles className="w-5 h-5 text-blue-400" />
                </div>
                <div className="text-sm">
                  <p className="text-[var(--text-primary)] font-semibold mb-2">🚀 Smart Auto-Fill Technology</p>
                  <p className="text-[var(--text-primary)]/80 text-sm mb-3">
                    Our intelligent scraper will automatically detect and extract your products, services, pricing information, 
                    and booking links to auto-fill the "Product & Service Offerings" and "Scheduling & Booking" sections above.
                  </p>
                  <div className="grid md:grid-cols-2 gap-4 text-xs text-[var(--text-primary)]/70">
                    <div className="flex items-center">
                      <Package className="w-3 h-3 mr-1" />
                      <span>Auto-detect products & services</span>
                    </div>
                    <div className="flex items-center">
                      <Calendar className="w-3 h-3 mr-1" />
                      <span>Find booking & calendar links</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            
            <div className="grid md:grid-cols-2 gap-6 mb-6">
              <InputField
                label="Main Website URL"
                field="mainWebsiteUrl"
                type="url"
                placeholder="https://yourwebsite.com"
                formData={formData}
                validationErrors={validationErrors}
                onInputChange={handleInputChange}
              />
              <InputField
                label="Contact/About Page URL"
                field="contactPageUrl"
                type="url"
                placeholder="https://yourwebsite.com/contact"
                formData={formData}
                validationErrors={validationErrors}
                onInputChange={handleInputChange}
              />
            </div>

            <InputField
              label="Additional URLs"
              field="otherUrls"
              rows={4}
              placeholder="https://yourwebsite.com/services&#10;https://yourwebsite.com/pricing&#10;https://yourwebsite.com/products&#10;https://yourwebsite.com/booking&#10;&#10;Enter URLs with products, services, pricing, or booking info..."
              formData={formData}
              validationErrors={validationErrors}
              onInputChange={handleInputChange}
            />
            <p className="mt-2 text-xs text-muted">
              🎯 <strong>Pro Tip:</strong> Include your services, pricing, products, and booking pages for automatic form filling
            </p>
          </CollapsibleSection>

          {/* Submit Button */}
          <div className="pt-8 border-t border-white/20">
            <button
              type="submit"
              className="group relative w-full py-6 px-8 bg-[#a80704] rounded-2xl overflow-hidden transition-all duration-500 hover:shadow-[0_0_40px_rgba(168,7,4,0.6)] hover:scale-[1.02] active:scale-[0.98]"
            >
              <div className="absolute inset-0 bg-white/10 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>

              <div className="relative flex items-center justify-center gap-4">
                <div className="flex items-center justify-center w-10 h-10 rounded-full bg-white/20 backdrop-blur-sm group-hover:rotate-180 transition-transform duration-700 group-hover:scale-110">
                  <Zap className="w-5 h-5 text-[var(--text-primary)] drop-shadow-lg group-hover:animate-pulse" />
                </div>

                <span className="text-xl font-bold text-[var(--text-primary)] drop-shadow-lg tracking-wide">
                  Generate Smart Business Assistant™ Prompt
                </span>

                <div className="flex items-center justify-center w-10 h-10 rounded-full bg-white/20 backdrop-blur-sm group-hover:-rotate-180 transition-transform duration-700 group-hover:scale-110">
                  <Sparkles className="w-5 h-5 text-[var(--text-primary)] drop-shadow-lg group-hover:animate-pulse" />
                </div>
              </div>

              <div className="absolute inset-0 rounded-2xl ring-2 ring-white/30 group-hover:ring-white/60 transition-all duration-300"></div>
            </button>
          </div>
        </form>
      </div>

      {/* Generated Prompt Output Section */}
      {generatedPrompt && (
        <div ref={outputRef} className="glass-card shadow-card overflow-hidden animate-slide-up">
          <div className="bg-[#a80704]/20 p-6 border-b border-primary-700/30 backdrop-blur-sm">
            <div className="flex items-center justify-between">
              <div className="flex items-center">
                <div className="bg-[#a80704] p-3 rounded-xl mr-4 shadow-glow">
                  <CheckCircle className="w-6 h-6 text-[var(--text-primary)]" />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-[var(--text-primary)]">🎉 Smart Business Assistant™ Prompt Generated!</h3>
                  <p className="text-sm text-muted">Your intelligent assistant is ready to deploy</p>
                </div>
              </div>
              <div className="flex items-center space-x-3">
                <button
                  onClick={() => setShowRefinementPanel(!showRefinementPanel)}
                  className="btn-secondary px-4 py-2 text-sm font-medium"
                >
                  <Wand2 className="w-4 h-4 mr-2" />
                  Refine Prompt
                </button>
                <div className="flex bg-white/10 rounded-xl p-1 backdrop-blur-sm">
                  <button
                    onClick={() => setViewMode('rendered')}
                    className={`flex items-center px-3 py-2 text-xs font-medium rounded-lg transition-all duration-300 ${
                      viewMode === 'rendered'
                        ? 'bg-white/20 text-[var(--text-primary)] shadow-sm'
                        : 'text-muted hover:text-[var(--text-primary)]'
                    }`}
                  >
                    <FileText className="w-3 h-3 mr-1" />
                    Formatted
                  </button>
                  <button
                    onClick={() => setViewMode('raw')}
                    className={`flex items-center px-3 py-2 text-xs font-medium rounded-lg transition-all duration-300 ${
                      viewMode === 'raw'
                        ? 'bg-white/20 text-[var(--text-primary)] shadow-sm'
                        : 'text-muted hover:text-[var(--text-primary)]'
                    }`}
                  >
                    Raw
                  </button>
                </div>
                <button
                  onClick={handleCopy}
                  className={`flex items-center px-6 py-3 text-sm font-semibold rounded-xl transition-all duration-300 transform hover:scale-105 ${
                    copied
                      ? 'bg-green-500/20 text-green-400 border-2 border-green-400 shadow-glow'
                      : 'btn-primary shadow-glow'
                  }`}
                >
                  {copied ? (
                    <>
                      <CheckCircle className="w-4 h-4 mr-2" />
                      Copied!
                    </>
                  ) : (
                    <>
                      <Copy className="w-4 h-4 mr-2" />
                      Copy Prompt
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>

          {/* Refinement Panel */}
          {showRefinementPanel && (
            <div className="bg-purple-500/10 border-b border-purple-400/20 p-6 backdrop-blur-sm">
              <div className="max-w-4xl mx-auto">
                <div className="flex items-center mb-4">
                  <Wand2 className="w-5 h-5 text-purple-400 mr-2" />
                  <h4 className="text-lg font-semibold text-[var(--text-primary)]">Refine Your Prompt</h4>
                </div>
                
                {refinementError && (
                  <div className="mb-4 p-3 bg-red-500/10 border border-red-400/20 rounded-xl backdrop-blur-sm">
                    <p className="text-red-400 text-sm">{refinementError}</p>
                  </div>
                )}

                <div className="mb-4">
                  <label className="block text-sm font-medium text-[var(--text-primary)] mb-2">
                    Refinement Instructions
                  </label>
                  <textarea
                    value={refinementInstructions}
                    onChange={(e) => setRefinementInstructions(e.target.value)}
                    rows={3}
                    className="input-glass w-full px-4 py-3 text-sm transition-all resize-vertical"
                    placeholder="Describe how you want to improve the prompt. E.g., 'Make it more conversational', 'Add more emphasis on lead generation', 'Include specific pricing instructions'..."
                  />
                </div>

                <div className="mb-4">
                  <p className="text-sm font-medium text-[var(--text-primary)] mb-2">Quick Suggestions:</p>
                  <div className="flex flex-wrap gap-2">
                    {refinementSuggestions.map((suggestion, index) => (
                      <button
                        key={index}
                        onClick={() => handleSuggestionClick(suggestion)}
                        className="px-3 py-1 text-xs bg-white/10 border border-purple-400/30 rounded-full hover:bg-purple-400/20 transition-all duration-300 text-purple-300 backdrop-blur-sm"
                      >
                        {suggestion}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex items-center space-x-3">
                  <button
                    onClick={handleRefinePrompt}
                    disabled={isRefining || !refinementInstructions.trim()}
                    className="btn-primary px-6 py-2 font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {isRefining ? (
                      <>
                        <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                        Refining...
                      </>
                    ) : (
                      <>
                        <Sparkles className="w-4 h-4 mr-2" />
                        Apply Refinement
                      </>
                    )}
                  </button>
                  <button
                    onClick={() => setShowRefinementPanel(false)}
                    className="btn-secondary px-4 py-2"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            </div>
          )}
          
          <div className="p-6">
            <div className="glass-card p-6">
              <div className="flex items-center justify-between mb-4">
                <span className="text-sm font-semibold text-[var(--text-primary)]">
                  {viewMode === 'rendered' ? 'Formatted System Prompt' : 'Raw Markdown Prompt'}
                </span>
                <div className="text-xs text-muted">
                  {generatedPrompt.length.toLocaleString()} characters
                </div>
              </div>
              
              {viewMode === 'rendered' ? (
                <div 
                  className="prose prose-sm max-w-none bg-white/95 backdrop-blur-sm border border-white/20 rounded-xl p-6 max-h-96 overflow-y-auto text-black shadow-card"
                  dangerouslySetInnerHTML={{ __html: renderMarkdown(generatedPrompt) }}
                />
              ) : (
                <textarea
                  value={generatedPrompt}
                  readOnly
                  className="w-full h-96 text-sm font-mono input-glass p-4 resize-none focus:outline-none"
                  style={{ fontFamily: 'ui-monospace, SFMono-Regular, "SF Mono", Consolas, "Liberation Mono", Menlo, monospace' }}
                />
              )}
            </div>
            
            <div className="mt-6 p-4 bg-primary-900/20 border border-primary-600/30 rounded-xl backdrop-blur-sm">
              <div className="flex items-start">
                <div className="bg-primary-600/20 p-1 rounded-full mr-3 mt-0.5">
                  <Sparkles className="w-4 h-4 text-primary-500" />
                </div>
                <div className="text-sm">
                  <p className="text-[var(--text-primary)] font-semibold mb-1">🚀 Ready to Deploy!</p>
                  <p className="text-muted text-xs">
                    Copy this markdown-formatted prompt and paste it as the system instructions in your AI platform (ChatGPT, Claude, etc.). 
                    Your intelligent Smart Business Assistant™ is now ready to help users with contextual, personalized responses.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default BotBuilderForm;