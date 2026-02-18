/*
  # Add NOT NULL constraint to assistant_name

  1. Changes
    - Add NOT NULL constraint to assistant_name column
    - Add CHECK constraint to prevent empty strings

  2. Purpose
    - Prevent data integrity issues with empty or null assistant names
    - Ensure all saved assistants have valid identifiable names
*/

DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'saved_bot_configurations' 
    AND column_name = 'assistant_name'
    AND is_nullable = 'YES'
  ) THEN
    ALTER TABLE saved_bot_configurations
      ALTER COLUMN assistant_name SET NOT NULL;
  END IF;
END $$;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conname = 'saved_bot_configurations_assistant_name_not_empty'
  ) THEN
    ALTER TABLE saved_bot_configurations
      ADD CONSTRAINT saved_bot_configurations_assistant_name_not_empty 
      CHECK (assistant_name <> '');
  END IF;
END $$;