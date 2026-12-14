import { STORAGE_KEYS } from "./storageKeys";
import { isKnownStorageKey, isValidStoredValue } from "./storedData";

const BACKUP_APP_NAME = "devdesk";
const BACKUP_VERSION = 1;

export const MAX_BACKUP_BYTES = 1024 * 1024; // 1 MB is far more than DevDesk ever stores

type BackupData = Record<string, unknown>;

type ParseResult =
  { ok: true; data: BackupData } | { ok: false; error: string };

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function downloadBackup() {
  const data: BackupData = {};

  for (const key of Object.values(STORAGE_KEYS)) {
    const raw = localStorage.getItem(key);

    if (raw === null) {
      continue;
    }

    try {
      data[key] = JSON.parse(raw);
    } catch {
      // Skip anything unreadable instead of failing the whole backup.
    }
  }

  const backup = {
    app: BACKUP_APP_NAME,
    version: BACKUP_VERSION,
    exportedAt: new Date().toISOString(),
    data,
  };

  const blob = new Blob([JSON.stringify(backup, null, 2)], {
    type: "application/json",
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");

  link.href = url;
  link.download = `devdesk-backup-${new Date().toISOString().slice(0, 10)}.json`;
  link.click();

  URL.revokeObjectURL(url);
}

export function parseBackup(text: string): ParseResult {
  let parsed: unknown;

  try {
    parsed = JSON.parse(text);
  } catch {
    return { ok: false, error: "That file isn't valid JSON." };
  }

  if (
    !isRecord(parsed) ||
    parsed.app !== BACKUP_APP_NAME ||
    !isRecord(parsed.data)
  ) {
    return {
      ok: false,
      error: "That doesn't look like a DevDesk backup file.",
    };
  }

  const data: BackupData = {};

  for (const [key, value] of Object.entries(parsed.data)) {
    // Keys DevDesk doesn't know about are ignored, never stored.
    if (!isKnownStorageKey(key)) {
      continue;
    }

    if (!isValidStoredValue(key, value)) {
      return {
        ok: false,
        error: "The backup has data in a format DevDesk can't read.",
      };
    }

    data[key] = value;
  }

  if (Object.keys(data).length === 0) {
    return { ok: false, error: "That backup file has no DevDesk data in it." };
  }

  return { ok: true, data };
}

export function summarizeBackup(data: BackupData): string {
  const describe = (key: string, singular: string, plural: string) => {
    const value = data[key];

    if (!Array.isArray(value)) {
      return null;
    }

    return `${value.length} ${value.length === 1 ? singular : plural}`;
  };

  const parts = [
    describe(STORAGE_KEYS.todos, "task", "tasks"),
    describe(STORAGE_KEYS.notes, "note", "notes"),
    describe(STORAGE_KEYS.contacts, "contact", "contacts"),
    describe(STORAGE_KEYS.alarms, "alarm", "alarms"),
  ].filter((part): part is string => part !== null);

  return parts.length > 0 ? parts.join(", ") : "your saved settings";
}

// Replaces what's on this device with the backup. Anything the backup
// doesn't contain is cleared, so the result matches the file exactly.
export function restoreBackup(data: BackupData) {
  for (const key of Object.values(STORAGE_KEYS)) {
    if (key in data) {
      localStorage.setItem(key, JSON.stringify(data[key]));
    } else {
      localStorage.removeItem(key);
    }
  }
}
