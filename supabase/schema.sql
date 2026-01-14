-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Rarities table
CREATE TABLE rarities (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT UNIQUE NOT NULL,
  weight INTEGER NOT NULL CHECK (weight > 0),
  color TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Characters table
CREATE TABLE characters (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  rarity_id UUID NOT NULL REFERENCES rarities(id) ON DELETE CASCADE,
  image_url TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Profiles table (extends auth.users)
CREATE TABLE profiles (
  user_id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  display_name TEXT,
  avatar_url TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- User characters (inventory)
CREATE TABLE user_characters (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  character_id UUID NOT NULL REFERENCES characters(id) ON DELETE CASCADE,
  acquired_at TIMESTAMPTZ DEFAULT NOW()
);

-- Daily chest claims (enforce 1 per 24h)
CREATE TABLE daily_chest_claims (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  claimed_at TIMESTAMPTZ DEFAULT NOW()
);

-- Wheel rounds
CREATE TABLE wheel_rounds (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  status TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'spinning', 'finished')),
  server_seed TEXT NOT NULL,
  client_seed_salt TEXT NOT NULL,
  nonce BIGINT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Wheel entries
CREATE TABLE wheel_entries (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  round_id UUID NOT NULL REFERENCES wheel_rounds(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  user_char_ids UUID[] NOT NULL,
  total_weight INTEGER NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Wheel results
CREATE TABLE wheel_results (
  round_id UUID PRIMARY KEY REFERENCES wheel_rounds(id) ON DELETE CASCADE,
  winner_user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  reveal_server_seed TEXT NOT NULL,
  hash_commit TEXT NOT NULL,
  rolled_at TIMESTAMPTZ DEFAULT NOW()
);

-- Headflip matches
CREATE TABLE headflip_matches (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  status TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'matched', 'finished', 'cancelled')),
  creator_user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  joiner_user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  creator_char_ids UUID[] NOT NULL,
  joiner_char_ids UUID[],
  creator_weight INTEGER NOT NULL,
  joiner_weight INTEGER,
  server_seed TEXT,
  nonce BIGINT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  finished_at TIMESTAMPTZ
);

-- Audit logs
CREATE TABLE audit_logs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  action TEXT NOT NULL,
  meta JSONB,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Indexes
CREATE INDEX idx_user_characters_user_id ON user_characters(user_id);
CREATE INDEX idx_user_characters_character_id ON user_characters(character_id);
CREATE INDEX idx_daily_chest_claims_user_id ON daily_chest_claims(user_id);
CREATE INDEX idx_daily_chest_claims_claimed_at ON daily_chest_claims(claimed_at);
CREATE INDEX idx_wheel_entries_round_id ON wheel_entries(round_id);
CREATE INDEX idx_wheel_entries_user_id ON wheel_entries(user_id);
CREATE INDEX idx_wheel_rounds_status ON wheel_rounds(status);
CREATE INDEX idx_headflip_matches_status ON headflip_matches(status);
CREATE INDEX idx_headflip_matches_creator ON headflip_matches(creator_user_id);
CREATE INDEX idx_headflip_matches_joiner ON headflip_matches(joiner_user_id);
CREATE INDEX idx_audit_logs_user_id ON audit_logs(user_id);
CREATE INDEX idx_audit_logs_created_at ON audit_logs(created_at);

-- Function to check if user can claim daily chest (24h rule)
CREATE OR REPLACE FUNCTION can_claim_daily_chest(p_user_id UUID)
RETURNS BOOLEAN AS $$
BEGIN
  RETURN NOT EXISTS (
    SELECT 1
    FROM daily_chest_claims
    WHERE user_id = p_user_id
      AND claimed_at > NOW() - INTERVAL '24 hours'
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to get total weight for user characters
CREATE OR REPLACE FUNCTION get_user_total_weight(p_user_id UUID, p_char_ids UUID[])
RETURNS INTEGER AS $$
DECLARE
  v_total_weight INTEGER;
BEGIN
  SELECT COALESCE(SUM(r.weight), 0)
  INTO v_total_weight
  FROM user_characters uc
  JOIN characters c ON uc.character_id = c.id
  JOIN rarities r ON c.rarity_id = r.id
  WHERE uc.user_id = p_user_id
    AND uc.id = ANY(p_char_ids);
  
  RETURN v_total_weight;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
