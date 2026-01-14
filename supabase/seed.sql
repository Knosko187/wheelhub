-- Seed rarities
INSERT INTO rarities (name, weight, color) VALUES
  ('Common', 1, '#9ca3af'),
  ('Rare', 2, '#3b82f6'),
  ('Epic', 4, '#a855f7'),
  ('Legendary', 8, '#f59e0b')
ON CONFLICT (name) DO NOTHING;

-- Seed demo characters (assuming rarities exist)
DO $$
DECLARE
  common_id UUID;
  rare_id UUID;
  epic_id UUID;
  legendary_id UUID;
BEGIN
  SELECT id INTO common_id FROM rarities WHERE name = 'Common';
  SELECT id INTO rare_id FROM rarities WHERE name = 'Rare';
  SELECT id INTO epic_id FROM rarities WHERE name = 'Epic';
  SELECT id INTO legendary_id FROM rarities WHERE name = 'Legendary';

  -- Common characters
  INSERT INTO characters (name, rarity_id, image_url) VALUES
    ('Warrior', common_id, NULL),
    ('Mage', common_id, NULL),
    ('Rogue', common_id, NULL),
    ('Knight', common_id, NULL)
  ON CONFLICT DO NOTHING;

  -- Rare characters
  INSERT INTO characters (name, rarity_id, image_url) VALUES
    ('Paladin', rare_id, NULL),
    ('Necromancer', rare_id, NULL),
    ('Assassin', rare_id, NULL)
  ON CONFLICT DO NOTHING;

  -- Epic characters
  INSERT INTO characters (name, rarity_id, image_url) VALUES
    ('Dragon Rider', epic_id, NULL),
    ('Archmage', epic_id, NULL)
  ON CONFLICT DO NOTHING;

  -- Legendary characters
  INSERT INTO characters (name, rarity_id, image_url) VALUES
    ('God Slayer', legendary_id, NULL),
    ('Time Lord', legendary_id, NULL)
  ON CONFLICT DO NOTHING;
END $$;
