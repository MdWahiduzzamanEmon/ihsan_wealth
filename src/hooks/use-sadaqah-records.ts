"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { useAuth } from "@/components/providers/auth-provider";
import type { SadaqahRecord } from "@/components/sadaqah/sadaqah-form";

export function useSadaqahRecords() {
  const { user, isAuthenticated, supabase } = useAuth();
  const [records, setRecords] = useState<SadaqahRecord[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const fetchId = useRef(0);
  const [failed, setFailed] = useState(false);
  /** Whose records are on screen: a reload for the same person shows no placeholder. */
  const loadedFor = useRef<string | null>(null);

  const userId = user?.id;
  const fetchRecords = useCallback(async () => {
    if (!userId) return;
    const id = ++fetchId.current;
    if (loadedFor.current !== userId) setIsLoading(true);
    try {
      // Prime the client's auth state before querying
      await supabase.auth.getSession();

      const { data, error } = await supabase
        .from("sadaqah_records")
        .select("*")
        // Only the signed-in person's own, whatever the database rules allow.
        .eq("user_id", userId)
        .order("date", { ascending: false });

      if (id !== fetchId.current) return;
      if (error) {
        console.error("Failed to fetch sadaqah records:", error.message);
        setFailed(true);
      } else {
        loadedFor.current = userId;
        setFailed(false);
        setRecords(
          (data || []).map((row) => ({
            id: row.id,
            amount: Number(row.amount),
            currency: row.currency || "USD",
            category: row.category,
            date: row.date,
            notes: row.notes || "",
          }))
        );
      }
    } catch (err) {
      console.error("Failed to fetch sadaqah records:", err);
      setFailed(true);
    } finally {
      if (id === fetchId.current) setIsLoading(false);
    }
  }, [supabase, userId]);

  useEffect(() => {
    if (!isAuthenticated || !user) {
      loadedFor.current = null;
      setRecords([]);
      setIsLoading(false);
      return;
    }
    fetchRecords();
  }, [isAuthenticated, user, fetchRecords]);

  const addRecord = useCallback(
    async (record: SadaqahRecord): Promise<boolean> => {
      try {
        await supabase.auth.getSession();
        const insert = () => supabase.from("sadaqah_records").insert({
          id: record.id,
          user_id: user!.id,
          amount: record.amount,
          currency: record.currency,
          category: record.category,
          date: record.date,
          notes: record.notes || null,
        });
        let { error } = await insert();
        // Sent before and the answer lost: store what is on the form now, which may have changed.
        if (error?.code === "23505") {
          await supabase.from("sadaqah_records").delete().eq("id", record.id);
          ({ error } = await insert());
        }
        if (error) throw error;
        await fetchRecords();
        return true;
      } catch (err) {
        console.error("Failed to save sadaqah:", err);
        return false;
      }
    },
    [supabase, user, fetchRecords]
  );

  const deleteRecord = useCallback(
    async (id: string): Promise<boolean> => {
      try {
        await supabase.auth.getSession();
        const { error } = await supabase
          .from("sadaqah_records")
          .delete()
          .eq("id", id);
        if (error) {
          console.error("Failed to delete sadaqah:", error.message);
          return false;
        }
        await fetchRecords();
        return true;
      } catch (err) {
        console.error("Failed to delete sadaqah:", err);
        return false;
      }
    },
    [supabase, fetchRecords]
  );

  return { records, addRecord, deleteRecord, isLoading, failed };
}
