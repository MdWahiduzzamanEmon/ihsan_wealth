-- The public key could read sadaqah_records in the live database, so a policy that is not one of
-- ours was allowing it (or row level security was off). Remove every policy on the table and put
-- the own-rows-only ones back.
ALTER TABLE sadaqah_records ENABLE ROW LEVEL SECURITY;

DO $$
DECLARE p record;
BEGIN
  FOR p IN SELECT policyname FROM pg_policies WHERE schemaname = 'public' AND tablename = 'sadaqah_records' LOOP
    EXECUTE format('DROP POLICY %I ON sadaqah_records', p.policyname);
  END LOOP;
END $$;

CREATE POLICY "Users can view own sadaqah" ON sadaqah_records FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own sadaqah" ON sadaqah_records FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can delete own sadaqah" ON sadaqah_records FOR DELETE USING (auth.uid() = user_id);
