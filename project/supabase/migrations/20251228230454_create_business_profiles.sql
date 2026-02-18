/*
  # Create Business Profiles Table

  1. New Tables
    - `business_profiles`
      - `id` (uuid, primary key) - Unique identifier for the business profile
      - `user_id` (uuid, foreign key) - References user_profiles.id
      - `business_name` (text) - Name of the business
      - `tagline` (text, nullable) - Business tagline or slogan
      - `industry` (text, nullable) - Industry category
      - `phone` (text, nullable) - Business phone number
      - `email` (text, nullable) - Business email address
      - `website` (text, nullable) - Business website URL
      - `address` (text, nullable) - Street address
      - `city` (text, nullable) - City
      - `state` (text, nullable) - State or region
      - `zip` (text, nullable) - ZIP or postal code
      - `country` (text, nullable) - Country
      - `business_hours` (jsonb, nullable) - Operating hours stored as JSON
      - `service_areas` (text[], nullable) - Array of service area locations
      - `logo_url` (text, nullable) - URL to uploaded logo
      - `primary_color` (text, nullable) - Primary brand color (hex code)
      - `accent_color` (text, nullable) - Accent brand color (hex code)
      - `social_links` (jsonb, nullable) - Social media links stored as JSON
      - `created_at` (timestamptz) - Record creation timestamp
      - `updated_at` (timestamptz) - Last update timestamp

  2. Security
    - Enable RLS on `business_profiles` table
    - Add policy for users to read their own business profile
    - Add policy for users to create their own business profile
    - Add policy for users to update their own business profile
    - Add policy for users to delete their own business profile

  3. Important Notes
    - Each user can have one business profile
    - business_hours stored as: {"monday": {"open": "09:00", "close": "17:00", "closed": false}, ...}
    - social_links stored as: {"facebook": "url", "twitter": "url", "linkedin": "url", ...}
    - service_areas is an array for flexible geographic coverage
*/

-- Create business_profiles table
CREATE TABLE IF NOT EXISTS business_profiles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES user_profiles(id) ON DELETE CASCADE,
  business_name text NOT NULL,
  tagline text,
  industry text,
  phone text,
  email text,
  website text,
  address text,
  city text,
  state text,
  zip text,
  country text DEFAULT 'United States',
  business_hours jsonb DEFAULT '{}',
  service_areas text[] DEFAULT '{}',
  logo_url text,
  primary_color text DEFAULT '#BA2B2B',
  accent_color text DEFAULT '#D4AF37',
  social_links jsonb DEFAULT '{}',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  UNIQUE(user_id)
);

-- Create index for faster lookups
CREATE INDEX IF NOT EXISTS business_profiles_user_id_idx ON business_profiles(user_id);

-- Enable Row Level Security
ALTER TABLE business_profiles ENABLE ROW LEVEL SECURITY;

-- Policy: Users can view their own business profile
CREATE POLICY "Users can view own business profile"
  ON business_profiles
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

-- Policy: Users can create their own business profile
CREATE POLICY "Users can create own business profile"
  ON business_profiles
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

-- Policy: Users can update their own business profile
CREATE POLICY "Users can update own business profile"
  ON business_profiles
  FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Policy: Users can delete their own business profile
CREATE POLICY "Users can delete own business profile"
  ON business_profiles
  FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- Create function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_business_profiles_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger to automatically update updated_at
DROP TRIGGER IF EXISTS update_business_profiles_updated_at_trigger ON business_profiles;
CREATE TRIGGER update_business_profiles_updated_at_trigger
  BEFORE UPDATE ON business_profiles
  FOR EACH ROW
  EXECUTE FUNCTION update_business_profiles_updated_at();