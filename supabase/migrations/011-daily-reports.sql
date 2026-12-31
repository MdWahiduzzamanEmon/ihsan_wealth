-- One row per person per day of the daily report. Only the owner can read or write it.
CREATE TABLE IF NOT EXISTS daily_reports (
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  date DATE NOT NULL,
  data JSONB NOT NULL DEFAULT '{}'::jsonb CHECK (octet_length(data::text) <= 8000),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (user_id, date)
);

ALTER TABLE daily_reports ENABLE ROW LEVEL SECURITY;

-- New tables are not open to the API by default; the policy below still limits each person to their own rows.
GRANT SELECT, INSERT, UPDATE, DELETE ON daily_reports TO authenticated, service_role;

DROP POLICY IF EXISTS "Own daily reports only" ON daily_reports;
CREATE POLICY "Own daily reports only" ON daily_reports
  FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
