/*
  # Update Saved Bot Configurations Schema

  1. Schema Changes
    - Drop obsolete columns: `business_description`, `products_services`, `target_audience`, `website_url`
    - Add new columns matching FormData interface:
      - `assistant_name` (text) - Name of the AI assistant
      - `company_name` (text) - Company/business name
      - `personality` (text) - Assistant personality traits
      - `assistant_purpose` (text) - What the assistant does
      - `objective` (text) - Primary objective/goal
      - `main_website_url` (text) - Main website URL
      - `contact_page_url` (text) - Contact page URL
      - `other_urls` (text[]) - Array of additional URLs
      - `offers` (text) - Products/services offered
      - `calendar_link` (text) - Booking/calendar link
      - `key_facts` (text) - Important facts about the business
    - Update `bot_name` to use `assistant_name` as primary identifier
    - Keep existing columns: `id`, `user_id`, `brand_voice`, `generated_prompt`, `created_at`, `updated_at`

  2. Security Updates
    - Add unique constraint on (user_id, assistant_name) to prevent duplicate names
    - Keep existing RLS policies

  3. Important Notes
    - Maximum 3 saved assistants per user (enforced at application level)
    - Auto-save after successful prompt generation
    - All fields except generated_prompt can be updated
*/

-- Drop obsolete columns if they exist
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'saved_bot_configurations' AND column_name = 'business_description'
  ) THEN
    ALTER TABLE saved_bot_configurations DROP COLUMN business_description;
  END IF;

  IF EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'saved_bot_configurations' AND column_name = 'products_services'
  ) THEN
    ALTER TABLE saved_bot_configurations DROP COLUMN products_services;
  END IF;

  IF EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'saved_bot_configurations' AND column_name = 'target_audience'
  ) THEN
    ALTER TABLE saved_bot_configurations DROP COLUMN target_audience;
  END IF;

  IF EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'saved_bot_configurations' AND column_name = 'website_url'
  ) THEN
    ALTER TABLE saved_bot_configurations DROP COLUMN website_url;
  END IF;
END $$;

-- Add new columns
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'saved_bot_configurations' AND column_name = 'assistant_name'
  ) THEN
    ALTER TABLE saved_bot_configurations ADD COLUMN assistant_name text;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'saved_bot_configurations' AND column_name = 'company_name'
  ) THEN
    ALTER TABLE saved_bot_configurations ADD COLUMN company_name text;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'saved_bot_configurations' AND column_name = 'personality'
  ) THEN
    ALTER TABLE saved_bot_configurations ADD COLUMN personality text;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'saved_bot_configurations' AND column_name = 'assistant_purpose'
  ) THEN
    ALTER TABLE saved_bot_configurations ADD COLUMN assistant_purpose text;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'saved_bot_configurations' AND column_name = 'objective'
  ) THEN
    ALTER TABLE saved_bot_configurations ADD COLUMN objective text;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'saved_bot_configurations' AND column_name = 'main_website_url'
  ) THEN
    ALTER TABLE saved_bot_configurations ADD COLUMN main_website_url text;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'saved_bot_configurations' AND column_name = 'contact_page_url'
  ) THEN
    ALTER TABLE saved_bot_configurations ADD COLUMN contact_page_url text;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'saved_bot_configurations' AND column_name = 'other_urls'
  ) THEN
    ALTER TABLE saved_bot_configurations ADD COLUMN other_urls text[] DEFAULT '{}';
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'saved_bot_configurations' AND column_name = 'offers'
  ) THEN
    ALTER TABLE saved_bot_configurations ADD COLUMN offers text;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'saved_bot_configurations' AND column_name = 'calendar_link'
  ) THEN
    ALTER TABLE saved_bot_configurations ADD COLUMN calendar_link text;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'saved_bot_configurations' AND column_name = 'key_facts'
  ) THEN
    ALTER TABLE saved_bot_configurations ADD COLUMN key_facts text;
  END IF;
END $$;

-- Migrate bot_name to assistant_name if needed
UPDATE saved_bot_configurations
SET assistant_name = bot_name
WHERE assistant_name IS NULL AND bot_name IS NOT NULL;

-- Drop bot_name column
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'saved_bot_configurations' AND column_name = 'bot_name'
  ) THEN
    ALTER TABLE saved_bot_configurations DROP COLUMN bot_name;
  END IF;
END $$;

-- Add unique constraint to prevent duplicate assistant names per user
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conname = 'saved_bot_configurations_user_assistant_unique'
  ) THEN
    ALTER TABLE saved_bot_configurations
    ADD CONSTRAINT saved_bot_configurations_user_assistant_unique
    UNIQUE (user_id, assistant_name);
  END IF;
END $$;

-- Create index for faster lookups by assistant name
CREATE INDEX IF NOT EXISTS saved_bot_configurations_assistant_name_idx
ON saved_bot_configurations(user_id, assistant_name);
