import React, { useState } from 'react';
import { Copy, CheckCircle, RotateCcw, Bot, Download, Eye } from 'lucide-react';
import { FormData } from '../types';

interface ResultDisplayProps {
  prompt: string;
  formData: FormData;
  onStartOver: () => void;
}

const ResultDisplay: React.FC<ResultDisplayProps> = ({ prompt, formData, onStartOver }) => {
  const [copied, setCopied] = useState(false);
  const [viewMode, setViewMode] = useState<'preview' | 'raw'>('preview');

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(prompt);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      const textArea = document.createElement('textarea');
      textArea.value = prompt;
      document.body.appendChild(textArea);
      textArea.select();
      document.execCommand('copy');
      document.body.removeChild(textArea);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleDownload = () => {
    const blob = new Blob([prompt], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${formData.assistantName.toLowerCase().replace(/\s+/g, '-')}-bot-prompt.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const personalityLabels: Record<string, string> = {
    'serious-professional': 'Serious and Professional',
    'friendly-cordial': 'Friendly and Cordial',
    'informal-friendly': 'Informal and Friendly',
    'empathetic-understanding': 'Empathetic and Understanding',
    'enthusiastic-motivating': 'Enthusiastic and Motivating'
  };

  const purposeLabels: Record<string, string> = {
    'question-answering': 'Question Answering',
    'sales': 'Sales',
    'appointment-booking': 'Appointment Booking',
    'consulting': 'Consulting'
  };

  return (
    <div className="space-y-6">
      {/* Success Header */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center">
            <div className="bg-green-100 p-3 rounded-lg mr-4">
              <CheckCircle className="w-8 h-8 text-green-600" />
            </div>
            <div>
              <h2 className="text-2xl font-semibold text-gray-900">Bot Prompt Generated</h2>
              <p className="text-gray-600">
                Your custom AI chatbot prompt for <span className="font-medium">{formData.assistantName}</span> is ready
              </p>
            </div>
          </div>
          <div className="flex items-center space-x-3">
            <button
              onClick={handleDownload}
              className="flex items-center px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
            >
              <Download className="w-4 h-4 mr-2" />
              Download
            </button>
            <button
              onClick={handleCopy}
              className={`flex items-center px-4 py-2 text-sm font-medium rounded-lg transition-colors ${
                copied
                  ? 'bg-green-100 text-green-700 border border-green-300'
                  : 'bg-blue-600 text-white hover:bg-blue-700'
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

      {/* Configuration Summary */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Configuration Summary</h3>
        <div className="grid md:grid-cols-3 gap-6">
          <div className="space-y-3">
            <div>
              <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">Assistant</p>
              <p className="text-sm text-gray-900">{formData.assistantName}</p>
            </div>
            <div>
              <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">Company</p>
              <p className="text-sm text-gray-900">{formData.companyName}</p>
            </div>
          </div>
          <div className="space-y-3">
            <div>
              <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">Personality</p>
              <p className="text-sm text-gray-900">{personalityLabels[formData.personality]}</p>
            </div>
            <div>
              <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">Purpose</p>
              <p className="text-sm text-gray-900">{purposeLabels[formData.assistantPurpose]}</p>
            </div>
          </div>
          <div className="space-y-3">
            <div>
              <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">Main Website</p>
              <p className="text-sm text-blue-600 truncate">{formData.mainWebsiteUrl}</p>
            </div>
            <div>
              <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">Contact Page</p>
              <p className="text-sm text-blue-600 truncate">{formData.contactPageUrl}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Generated Prompt */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200">
        <div className="p-6 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold text-gray-900">Generated System Prompt</h3>
            <div className="flex items-center space-x-2">
              <div className="flex bg-gray-100 rounded-lg p-1">
                <button
                  onClick={() => setViewMode('preview')}
                  className={`flex items-center px-3 py-1 text-xs font-medium rounded-md transition-colors ${
                    viewMode === 'preview'
                      ? 'bg-white text-gray-900 shadow-sm'
                      : 'text-gray-600 hover:text-gray-900'
                  }`}
                >
                  <Eye className="w-3 h-3 mr-1" />
                  Preview
                </button>
                <button
                  onClick={() => setViewMode('raw')}
                  className={`flex items-center px-3 py-1 text-xs font-medium rounded-md transition-colors ${
                    viewMode === 'raw'
                      ? 'bg-white text-gray-900 shadow-sm'
                      : 'text-gray-600 hover:text-gray-900'
                  }`}
                >
                  Raw
                </button>
              </div>
            </div>
          </div>
        </div>
        
        <div className="p-6">
          {viewMode === 'preview' ? (
            <div className="prose prose-sm max-w-none">
              <pre className="bg-gray-50 border border-gray-200 rounded-lg p-4 text-sm whitespace-pre-wrap overflow-x-auto max-h-96 overflow-y-auto font-mono">
                {prompt}
              </pre>
            </div>
          ) : (
            <textarea
              value={prompt}
              readOnly
              className="w-full h-96 p-4 text-sm font-mono bg-gray-50 border border-gray-200 rounded-lg resize-none focus:outline-none"
            />
          )}
        </div>
      </div>

      {/* Actions */}
      <div className="flex justify-center">
        <button
          onClick={onStartOver}
          className="flex items-center px-6 py-3 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
        >
          <RotateCcw className="w-4 h-4 mr-2" />
          Create Another Bot
        </button>
      </div>
    </div>
  );
};

export default ResultDisplay;