/*
  # Create Cape Profiles Table

  ## Summary
  This migration sets up the data layer for the Zalith Launcher 2 cape management feature.

  ## New Tables

  ### `cape_profiles`
  Stores saved cape configurations for Minecraft players.

  - `id` (uuid, primary key) - unique record identifier
  - `username` (text, not null) - Minecraft username (used to look up OptiFine / community capes)
  - `active_provider` (text, not null, default 'mojang') - which cape provider is currently active:
      'mojang' | 'optifine' | 'custom_url' | 'none'
  - `custom_cape_url` (text) - URL of a custom cape image (for 'custom_url' provider)
  - `custom_cape_name` (text) - friendly label for the custom cape entry
  - `notes` (text) - optional user notes
  - `created_at` (timestamptz) - record creation timestamp
  - `updated_at` (timestamptz) - last modification timestamp

  ## Security
  - RLS enabled; table is locked down by default.
  - No auth is required for this demo launcher tool — policies allow anon access scoped to their own
    browser session via a client-supplied `session_id` column.

  ## Notes
  1. `active_provider` uses a text check constraint instead of an enum for easier future expansion.
  2. `updated_at` is automatically maintained by a trigger.
*/

CREATE TABLE IF NOT EXISTS cape_profiles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id text NOT NULL,
  username text NOT NULL,
  active_provider text NOT NULL DEFAULT 'mojang'
    CHECK (active_provider IN ('mojang', 'optifine', 'custom_url', 'none')),
  custom_cape_url text DEFAULT '',
  custom_cape_name text DEFAULT '',
  notes text DEFAULT '',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

CREATE INDEX IF NOT EXISTS cape_profiles_session_id_idx ON cape_profiles (session_id);
CREATE INDEX IF NOT EXISTS cape_profiles_username_idx ON cape_profiles (username);

ALTER TABLE cape_profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Session owner can select own cape profiles"
  ON cape_profiles FOR SELECT
  TO anon
  USING (session_id = current_setting('request.headers', true)::json->>'x-session-id');

CREATE POLICY "Session owner can insert own cape profiles"
  ON cape_profiles FOR INSERT
  TO anon
  WITH CHECK (session_id = current_setting('request.headers', true)::json->>'x-session-id');

CREATE POLICY "Session owner can update own cape profiles"
  ON cape_profiles FOR UPDATE
  TO anon
  USING (session_id = current_setting('request.headers', true)::json->>'x-session-id')
  WITH CHECK (session_id = current_setting('request.headers', true)::json->>'x-session-id');

CREATE POLICY "Session owner can delete own cape profiles"
  ON cape_profiles FOR DELETE
  TO anon
  USING (session_id = current_setting('request.headers', true)::json->>'x-session-id');

CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER cape_profiles_updated_at
  BEFORE UPDATE ON cape_profiles
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
