/*
  # Kingdom Life AI Bot Builder - Authentication Schema

  ## Overview
  This migration creates the authentication and user management schema for the Kingdom Life AI Bot Builder application.

  ## New Tables
  
  ### `user_profiles`
  Stores additional user profile information linked to Supabase auth.users
  - `id` (uuid, primary key) - References auth.users(id)
  - `username` (text, unique) - User's display name
  - `full_name` (text) - User's full name
  - `created_at` (timestamptz) - Account creation timestamp
  - `updated_at` (timestamptz) - Last update timestamp

  ### `user_api_keys`
  Securely stores encrypted OpenAI API keys for each user
  - `id` (uuid, primary key) - Unique identifier
  - `user_id` (uuid, foreign key) - References user_profiles(id)
  - `encrypted_api_key` (text) - Encrypted OpenAI API key
  - `key_name` (text) - Optional name/label for the key
  - `is_active` (boolean) - Whether this key is currently active
  - `created_at` (timestamptz) - When key was added
  - `updated_at` (timestamptz) - Last update timestamp

  ### `saved_bot_configurations`
  Stores user's saved bot configurations and prompts
  - `id` (uuid, primary key) - Unique identifier
  - `user_id` (uuid, foreign key) - References user_profiles(id)
  - `bot_name` (text) - Name of the bot configuration
  - `business_description` (text) - Business description input
  - `products_services` (text) - Products/services input
  - `target_audience` (text) - Target audience input
  - `brand_voice` (text) - Brand voice input
  - `website_url` (text) - Scraped website URL
  - `generated_prompt` (text) - Generated AI prompt
  - `created_at` (timestamptz) - Creation timestamp
  - `updated_at` (timestamptz) - Last update timestamp

  ## Security
  
  ### Row Level Security (RLS)
  All tables have RLS enabled with policies ensuring users can only access their own data
  
  ### Policies Created
  1. **user_profiles**
     - Users can view their own profile
     - Users can update their own profile
     - New profiles are created automatically via trigger on auth.users insert
  
  2. **user_api_keys**
     - Users can view their own API keys
     - Users can insert their own API keys
     - Users can update their own API keys
     - Users can delete their own API keys
  
  3. **saved_bot_configurations**
     - Users can view their own bot configurations
     - Users can insert their own bot configurations
     - Users can update their own bot configurations
     - Users can delete their own bot configurations

  ## Important Notes
  - API keys are stored encrypted (application-level encryption recommended)
  - RLS policies ensure complete data isolation between users
  - Automatic timestamp updates via triggers
  - Username uniqueness is enforced
  - All foreign key relationships use CASCADE for proper cleanup
*/

-- Enable UUID extension if not already enabled
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Create user_profiles table
CREATE TABLE IF NOT EXISTS user_profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  username text UNIQUE NOT NULL,
  full_name text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create user_api_keys table
CREATE TABLE IF NOT EXISTS user_api_keys (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id uuid NOT NULL REFERENCES user_profiles(id) ON DELETE CASCADE,
  encrypted_api_key text NOT NULL,
  key_name text DEFAULT 'Default Key',
  is_active boolean DEFAULT true,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create saved_bot_configurations table
CREATE TABLE IF NOT EXISTS saved_bot_configurations (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id uuid NOT NULL REFERENCES user_profiles(id) ON DELETE CASCADE,
  bot_name text NOT NULL,
  business_description text,
  products_services text,
  target_audience text,
  brand_voice text,
  website_url text,
  generated_prompt text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_user_api_keys_user_id ON user_api_keys(user_id);
CREATE INDEX IF NOT EXISTS idx_user_api_keys_active ON user_api_keys(user_id, is_active);
CREATE INDEX IF NOT EXISTS idx_saved_bots_user_id ON saved_bot_configurations(user_id);
CREATE INDEX IF NOT EXISTS idx_saved_bots_created ON saved_bot_configurations(user_id, created_at DESC);

-- Enable Row Level Security on all tables
ALTER TABLE user_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_api_keys ENABLE ROW LEVEL SECURITY;
ALTER TABLE saved_bot_configurations ENABLE ROW LEVEL SECURITY;

-- RLS Policies for user_profiles
CREATE POLICY "Users can view own profile"
  ON user_profiles FOR SELECT
  TO authenticated
  USING (auth.uid() = id);

CREATE POLICY "Users can update own profile"
  ON user_profiles FOR UPDATE
  TO authenticated
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

-- RLS Policies for user_api_keys
CREATE POLICY "Users can view own API keys"
  ON user_api_keys FOR SELECT
  TO authenticated
  USING (user_id = auth.uid());

CREATE POLICY "Users can insert own API keys"
  ON user_api_keys FOR INSERT
  TO authenticated
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "Users can update own API keys"
  ON user_api_keys FOR UPDATE
  TO authenticated
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "Users can delete own API keys"
  ON user_api_keys FOR DELETE
  TO authenticated
  USING (user_id = auth.uid());

-- RLS Policies for saved_bot_configurations
CREATE POLICY "Users can view own bot configs"
  ON saved_bot_configurations FOR SELECT
  TO authenticated
  USING (user_id = auth.uid());

CREATE POLICY "Users can insert own bot configs"
  ON saved_bot_configurations FOR INSERT
  TO authenticated
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "Users can update own bot configs"
  ON saved_bot_configurations FOR UPDATE
  TO authenticated
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "Users can delete own bot configs"
  ON saved_bot_configurations FOR DELETE
  TO authenticated
  USING (user_id = auth.uid());

-- Create trigger function for updating updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ language 'plpgsql';

-- Create triggers for automatic updated_at updates
CREATE TRIGGER update_user_profiles_updated_at
  BEFORE UPDATE ON user_profiles
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_user_api_keys_updated_at
  BEFORE UPDATE ON user_api_keys
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_saved_bot_configurations_updated_at
  BEFORE UPDATE ON saved_bot_configurations
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Create function to automatically create user profile on signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.user_profiles (id, username, full_name)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'username', split_part(NEW.email, '@', 1)),
    COALESCE(NEW.raw_user_meta_data->>'full_name', '')
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create trigger to automatically create profile on user signup
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user();