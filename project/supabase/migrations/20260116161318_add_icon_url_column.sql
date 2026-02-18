/*
  # Add Icon URL Column to Saved Bot Configurations

  1. Schema Changes
    - Add `icon_url` column to `saved_bot_configurations` table
      - Type: text (stores base64 data URI or external URL)
      - Nullable: allows assistants without custom icons
      - Purpose: Store custom assistant icon images

  2. Notes
    - Icons are stored as base64 data URIs for simplicity
    - Maximum recommended size: 2MB
    - Supported formats: PNG, JPG, JPEG, GIF, WebP
    - Falls back to default Bot icon when null
*/

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'saved_bot_configurations' AND column_name = 'icon_url'
  ) THEN
    ALTER TABLE saved_bot_configurations ADD COLUMN icon_url text;
  END IF;
END $$;
