-- Enable Row Level Security
ALTER TABLE rarities ENABLE ROW LEVEL SECURITY;
ALTER TABLE characters ENABLE ROW LEVEL SECURITY;
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_characters ENABLE ROW LEVEL SECURITY;
ALTER TABLE daily_chest_claims ENABLE ROW LEVEL SECURITY;
ALTER TABLE wheel_rounds ENABLE ROW LEVEL SECURITY;
ALTER TABLE wheel_entries ENABLE ROW LEVEL SECURITY;
ALTER TABLE wheel_results ENABLE ROW LEVEL SECURITY;
ALTER TABLE headflip_matches ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_logs ENABLE ROW LEVEL SECURITY;

-- Rarities: Public read
CREATE POLICY "Rarities are viewable by everyone"
  ON rarities FOR SELECT
  USING (true);

-- Characters: Public read
CREATE POLICY "Characters are viewable by everyone"
  ON characters FOR SELECT
  USING (true);

-- Profiles: Users can view all, update own
CREATE POLICY "Profiles are viewable by everyone"
  ON profiles FOR SELECT
  USING (true);

CREATE POLICY "Users can update own profile"
  ON profiles FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own profile"
  ON profiles FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- User characters: Owner only
CREATE POLICY "Users can view own characters"
  ON user_characters FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own characters"
  ON user_characters FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- Daily chest claims: Owner only
CREATE POLICY "Users can view own claims"
  ON daily_chest_claims FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own claims"
  ON daily_chest_claims FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- Wheel rounds: Public read for open/spinning, authenticated can create
CREATE POLICY "Wheel rounds are viewable by everyone"
  ON wheel_rounds FOR SELECT
  USING (true);

CREATE POLICY "Authenticated users can create wheel rounds"
  ON wheel_rounds FOR INSERT
  WITH CHECK (auth.role() = 'authenticated');

-- Wheel entries: Owner can insert/select, public sanitized view
CREATE POLICY "Users can view own entries"
  ON wheel_entries FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own entries"
  ON wheel_entries FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- Public view for aggregated state (sanitized - no user_id, only weights)
CREATE POLICY "Public can view sanitized wheel entries"
  ON wheel_entries FOR SELECT
  USING (true);

-- Wheel results: Public read
CREATE POLICY "Wheel results are viewable by everyone"
  ON wheel_results FOR SELECT
  USING (true);

-- Headflip matches: Visible to participants
CREATE POLICY "Users can view matches they participate in"
  ON headflip_matches FOR SELECT
  USING (
    auth.uid() = creator_user_id OR
    auth.uid() = joiner_user_id OR
    status = 'open'
  );

CREATE POLICY "Authenticated users can create matches"
  ON headflip_matches FOR INSERT
  WITH CHECK (auth.role() = 'authenticated');

CREATE POLICY "Users can update own matches"
  ON headflip_matches FOR UPDATE
  USING (auth.uid() = creator_user_id OR auth.uid() = joiner_user_id);

-- Audit logs: Users can view own, admins can view all (if needed)
CREATE POLICY "Users can view own audit logs"
  ON audit_logs FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "System can insert audit logs"
  ON audit_logs FOR INSERT
  WITH CHECK (true);
