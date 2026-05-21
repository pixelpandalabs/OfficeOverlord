import type { SupabaseClient } from "@supabase/supabase-js";
import { createInitialSnapshot } from "../domain/seed";
import type { OfficeSnapshot } from "../domain/types";
import {
  createLocalStorageRepository,
  createMemoryRepository,
  type OfficeRepository
} from "./repository";
import { createOptionalSupabaseClient } from "./supabaseClient";
import { createSupabaseRepository } from "./supabaseRepository";

export type OfficePersistenceMode = "auto" | "supabase" | "local" | "memory";
export type OfficePersistenceKind = "supabase" | "local" | "memory";

export interface OfficePersistenceEnvironment {
  VITE_SUPABASE_URL?: string;
  VITE_SUPABASE_ANON_KEY?: string;
  VITE_OFFICE_SNAPSHOT_ID?: string;
  VITE_OFFICE_PERSISTENCE?: OfficePersistenceMode;
}

export interface OfficeRepositorySelection {
  repository: OfficeRepository;
  kind: OfficePersistenceKind;
  label: string;
  setupError?: string;
}

export interface SelectOfficeRepositoryOptions {
  initialSnapshot?: OfficeSnapshot;
  env?: OfficePersistenceEnvironment;
  storage?: Storage;
  supabaseClient?: SupabaseClient | null;
  createSupabaseClient?: () => SupabaseClient | null;
}

const missingSupabaseConfigError = "Supabase persistence needs VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY.";

function readEnvironment(): OfficePersistenceEnvironment {
  return (import.meta as ImportMeta & { env?: OfficePersistenceEnvironment }).env ?? {};
}

function hasSupabaseConfig(env: OfficePersistenceEnvironment): boolean {
  return Boolean(env.VITE_SUPABASE_URL && env.VITE_SUPABASE_ANON_KEY);
}

function memorySelection(initialSnapshot: OfficeSnapshot, setupError?: string): OfficeRepositorySelection {
  return {
    repository: createMemoryRepository(initialSnapshot),
    kind: "memory",
    label: "Memory",
    setupError
  };
}

function localSelection(initialSnapshot: OfficeSnapshot, storage?: Storage): OfficeRepositorySelection {
  return {
    repository: createLocalStorageRepository(initialSnapshot, "etsy-agent-office:snapshot", storage),
    kind: "local",
    label: "Local"
  };
}

function supabaseSelection(
  initialSnapshot: OfficeSnapshot,
  snapshotId: string,
  client: SupabaseClient
): OfficeRepositorySelection {
  return {
    repository: createSupabaseRepository({
      client,
      fallbackSnapshot: initialSnapshot,
      snapshotId
    }),
    kind: "supabase",
    label: "Supabase"
  };
}

export function selectOfficeRepository(options: SelectOfficeRepositoryOptions = {}): OfficeRepositorySelection {
  const initialSnapshot = options.initialSnapshot ?? createInitialSnapshot();
  const env = options.env ?? readEnvironment();
  const mode = env.VITE_OFFICE_PERSISTENCE ?? "auto";
  const snapshotId = env.VITE_OFFICE_SNAPSHOT_ID ?? "default";
  const configured = hasSupabaseConfig(env);

  if (mode === "auto" || mode === "supabase") {
    const client =
      options.supabaseClient !== undefined
        ? options.supabaseClient
        : configured
          ? (options.createSupabaseClient ?? createOptionalSupabaseClient)()
          : null;

    if (client !== null) {
      return supabaseSelection(initialSnapshot, snapshotId, client);
    }

    if (mode === "supabase") {
      return memorySelection(initialSnapshot, missingSupabaseConfigError);
    }
  }

  if (mode === "memory") {
    return memorySelection(initialSnapshot);
  }

  return localSelection(initialSnapshot, options.storage);
}
