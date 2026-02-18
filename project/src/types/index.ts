export type OpenAIModel = 'openai/gpt-5-mini' | 'openai/gpt-5-nano';

export interface FormData {
  assistantName: string;
  companyName: string;
  personality: string;
  assistantPurpose: string;
  objective: string;
  mainWebsiteUrl: string;
  contactPageUrl: string;
  otherUrls?: string;
  offers?: string;
  calendarLink?: string;
  brandVoice?: string;
  keyFacts?: string;
  selectedModel?: OpenAIModel;
  enablePromptProtection?: boolean;
  customProtectionTriggers?: string;
  iconUrl?: string;
}

export interface ScrapedContent {
  url: string;
  content: string;
  error?: string;
}

export interface BusinessHours {
  [day: string]: {
    open: string;
    close: string;
    closed: boolean;
  };
}

export interface SocialLinks {
  facebook?: string;
  twitter?: string;
  linkedin?: string;
  instagram?: string;
  youtube?: string;
}

export interface BusinessProfile {
  id?: string;
  user_id?: string;
  business_name: string;
  tagline?: string;
  industry?: string;
  phone?: string;
  email?: string;
  website?: string;
  address?: string;
  city?: string;
  state?: string;
  zip?: string;
  country?: string;
  business_hours?: BusinessHours;
  service_areas?: string[];
  logo_url?: string;
  primary_color?: string;
  accent_color?: string;
  social_links?: SocialLinks;
  created_at?: string;
  updated_at?: string;
}
