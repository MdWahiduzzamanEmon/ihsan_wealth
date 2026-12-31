-- A card count could be written in any person's name. It may now be your own or nobody's.
DROP POLICY IF EXISTS "Anyone can insert eid stats" ON eid_card_stats;
CREATE POLICY "Anyone can insert eid stats" ON eid_card_stats
  FOR INSERT WITH CHECK (user_id IS NULL OR auth.uid() = user_id);
