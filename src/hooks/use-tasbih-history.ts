"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { useAuth } from "@/components/providers/auth-provider";
import { getLocalDateStr } from "@/lib/date-utils";
import { fetchAll } from "@/lib/supabase/fetch-all";

export interface TasbihSession {
  id: string;
  dhikr_type: string;
  custom_text?: string;
  target_count: number;
  completed_count: number;
  completed_at: string;
  date: string;
}

export function useTasbihHistory() {
  const { user, isAuthenticated, supabase } = useAuth();
  const [sessions, setSessions] = useState<TasbihSession[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const fetchId = useRef(0);
  const [failed, setFailed] = useState(false);

  const userId = user?.id;
  /** Whose sessions are on screen: a reload for the same person shows no placeholder. */
  const loadedFor = useRef<string | null>(null);
  /** Counted but not yet stored, so that nothing counted is lost. */
  const [unsaved, setUnsaved] = useState<TasbihSession[]>([]);

  const fetchSessions = useCallback(async () => {
    const id = ++fetchId.current;
    if (!userId) return;
    if (loadedFor.current !== userId) setIsLoading(true);
    try {
      await supabase.auth.getSession();
      const data = await fetchAll<TasbihSession>((from, to) =>
        supabase.from("tasbih_sessions").select("*").eq("user_id", userId).order("completed_at", { ascending: false }).order("id").range(from, to)
      );

      if (id !== fetchId.current) return;
      loadedFor.current = userId;
      setFailed(false);
      setSessions(
        data.map((row) => ({
          id: row.id,
          dhikr_type: row.dhikr_type,
          custom_text: row.custom_text || undefined,
          target_count: row.target_count,
          completed_count: row.completed_count,
          completed_at: row.completed_at,
          date: row.date,
        }))
      );
    } catch (err) {
      console.error("Failed to fetch tasbih sessions:", err);
      if (id === fetchId.current) setFailed(true);
    } finally {
      if (id === fetchId.current) setIsLoading(false);
    }
  }, [supabase, userId]);

  useEffect(() => {
    if (!isAuthenticated || !user) {
      loadedFor.current = null;
      setSessions([]);
      setUnsaved([]);
      setIsLoading(false);
      return;
    }
    fetchSessions();
  }, [isAuthenticated, user, fetchSessions]);

  /** True once the row is stored (a row already there counts). */
  const store = useCallback(
    async (session: TasbihSession) => {
      try {
        await supabase.auth.getSession();
        const { error } = await supabase.from("tasbih_sessions").insert({
          id: session.id,
          user_id: userId,
          dhikr_type: session.dhikr_type,
          custom_text: session.custom_text || null,
          target_count: session.target_count,
          completed_count: session.completed_count,
          completed_at: session.completed_at,
          date: session.date,
        });
        if (error && error.code !== "23505") throw error;
        return true;
      } catch (err) {
        console.error("Failed to save tasbih session:", err);
        return false;
      }
    },
    [supabase, userId]
  );

  const addSession = useCallback(
    async (session: Omit<TasbihSession, "id" | "completed_at" | "date">) => {
      const now = new Date();
      const newSession: TasbihSession = {
        id: crypto.randomUUID(),
        ...session,
        completed_at: now.toISOString(),
        date: getLocalDateStr(now),
      };
      if (await store(newSession)) await fetchSessions();
      else setUnsaved((waiting) => [...waiting, newSession]);
      return newSession;
    },
    [store, fetchSessions]
  );

  const retryUnsaved = useCallback(async () => {
    const stored = await Promise.all(unsaved.map(store));
    setUnsaved((waiting) => waiting.filter((s) => !stored[unsaved.indexOf(s)]));
    if (stored.some(Boolean)) await fetchSessions();
  }, [unsaved, store, fetchSessions]);

  const deleteSession = useCallback(
    async (id: string): Promise<boolean> => {
      try {
        await supabase.auth.getSession();
        const { error } = await supabase
          .from("tasbih_sessions")
          .delete()
          .eq("id", id);
        if (error) {
          console.error("Failed to delete tasbih session:", error.message);
          return false;
        }
        await fetchSessions();
        return true;
      } catch (err) {
        console.error("Failed to delete tasbih session:", err);
        return false;
      }
    },
    [supabase, fetchSessions]
  );

  const today = getLocalDateStr();
  const todaySessions = sessions.filter((s) => s.date === today);
  const todayTotal = todaySessions.reduce((sum, s) => sum + s.completed_count, 0);

  return { sessions, todaySessions, todayTotal, addSession, deleteSession, isLoading, failed, unsaved: unsaved.length, retryUnsaved };
}
