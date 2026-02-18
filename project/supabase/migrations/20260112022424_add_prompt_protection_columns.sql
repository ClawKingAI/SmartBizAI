/*
  # Add Prompt Injection Protection Fields

  1. New Columns
    - `enable_prompt_protection` (boolean)
      - Enables/disables automatic prompt injection protection layer
      - Defaults to false for existing records
    - `custom_protection_triggers` (text, nullable)
      - Optional custom trigger words/phrases to monitor
      - Comma-separated list of sensitive phrases

  2. Changes
    - Adds two new columns to `saved_bot_configurations` table
    - Uses IF NOT EXISTS to safely add columns without errors
    - Includes default values for backward compatibility
*/

-- Add enable_prompt_protection column if it doesn't exist
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'saved_bot_configurations'
    AND column_name = 'enable_prompt_protection'
  ) THEN
    ALTER TABLE saved_bot_configurations
    ADD COLUMN enable_prompt_protection boolean DEFAULT false;
  END IF;
END $$;

-- Add custom_protection_triggers column if it doesn't exist
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'saved_bot_configurations'
    AND column_name = 'custom_protection_triggers'
  ) THEN
    ALTER TABLE saved_bot_configurations
    ADD COLUMN custom_protection_triggers text;
  END IF;
END $$;