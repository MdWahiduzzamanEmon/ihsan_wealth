-- Names were written to the leaderboard without being asked for. Clear those of everyone who has not
-- turned them on since.
UPDATE salat_streaks s
SET display_name = NULL
FROM auth.users u
WHERE u.id = s.user_id
  AND COALESCE(u.raw_user_meta_data->>'show_on_leaderboard', 'false') <> 'true';
