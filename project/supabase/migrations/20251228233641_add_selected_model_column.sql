/*
  # Add selected_model Column for GPT-5 Model Selection

  1. Schema Changes
    - Add `selected_model` column to `saved_bot_configurations` table
      - Type: text
      - Default: 'gpt-5-mini'
      - Valid values: 'gpt-5', 'gpt-5-mini', 'gpt-5-nano'

  2. Purpose
    - Store the user's GPT-5 model selection for each saved assistant
    - Enable users to choose between different GPT-5 models based on their needs
    - Maintain model selection when loading saved configurations

  3. Important Notes
    - This app ONLY uses GPT-5 models (gpt-5, gpt-5-mini, gpt-5-nano)
    - NO fallbacks to GPT-4 or older models
    - Default model is gpt-5-mini for balanced capability and cost
*/

-- Add selected_model column to saved_bot_configurations
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'saved_bot_configurations' AND column_name = 'selected_model'
  ) THEN
    ALTER TABLE saved_bot_configurations
    ADD COLUMN selected_model text DEFAULT 'gpt-5-mini';
  END IF;
END $$;

-- Add check constraint to ensure only valid GPT-5 models are stored
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conname = 'saved_bot_configurations_selected_model_check'
  ) THEN
    ALTER TABLE saved_bot_configurations
    ADD CONSTRAINT saved_bot_configurations_selected_model_check
    CHECK (selected_model IN ('gpt-5', 'gpt-5-mini', 'gpt-5-nano'));
  END IF;
END $$;

-- Update any NULL values to default
UPDATE saved_bot_configurations
SET selected_model = 'gpt-5-mini'
WHERE selected_model IS NULL;