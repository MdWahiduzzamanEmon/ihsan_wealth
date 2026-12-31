import type { User } from "@supabase/supabase-js";

/** What to call someone and how to picture them, from their account. */
export function userProfile(user: User | null | undefined) {
  const meta = user?.user_metadata ?? {};
  return {
    name: String(meta.name || meta.full_name || user?.email?.split("@")[0] || ""),
    photo: String(meta.avatar_url || meta.picture || ""),
    google: Boolean(user?.app_metadata?.providers?.includes("google")),
  };
}
