import type { SupabaseClient } from "@supabase/supabase-js";
import { createInitialSnapshot } from "../domain/seed";
import type { OfficeSnapshot } from "../domain/types";
import { createMemoryRepository, cloneSnapshot, type OfficeRepository } from "./repository";
import { createOptionalSupabaseClient } from "./supabaseClient";

interface SupabaseRepositoryOptions {
  client?: SupabaseClient | null;
  snapshotId?: string;
  fallbackSnapshot?: OfficeSnapshot;
}

function errorMessage(error: unknown): string {
  if (error instanceof Error) {
    return error.message;
  }

  if (typeof error === "object" && error !== null && "message" in error && typeof error.message === "string") {
    return error.message;
  }

  return String(error);
}

function supabaseSnapshotError(action: "load" | "save", error: unknown): Error {
  return new Error(`Failed to ${action} Supabase office snapshot: ${errorMessage(error)}`, { cause: error });
}

export function createSupabaseRepository(options: SupabaseRepositoryOptions = {}): OfficeRepository {
  const client = options.client === undefined ? createOptionalSupabaseClient() : options.client;
  const snapshotId = options.snapshotId ?? "default";
  const fallbackSnapshot = options.fallbackSnapshot ?? createInitialSnapshot();

  if (client === null) {
    return createMemoryRepository(fallbackSnapshot);
  }

  return {
    async loadSnapshot() {
      const { data, error } = await client
        .from("office_snapshots")
        .select("snapshot")
        .eq("id", snapshotId)
        .maybeSingle();

      if (error !== null) {
        throw supabaseSnapshotError("load", error);
      }

      if (data?.snapshot === undefined || data.snapshot === null) {
        return cloneSnapshot(fallbackSnapshot);
      }

      return cloneSnapshot(data.snapshot as OfficeSnapshot);
    },
    async saveSnapshot(snapshot) {
      const snapshotToSave = cloneSnapshot(snapshot);
      const { error } = await client.from("office_snapshots").upsert({
        id: snapshotId,
        snapshot: snapshotToSave,
        updated_at: new Date().toISOString()
      });

      if (error !== null) {
        throw supabaseSnapshotError("save", error);
      }
    }
  };
}
