import { useEffect, useId, useRef, useState } from "react";
import { STORAGE_ERROR_EVENT, repairStoredValue } from "../lib/storedData";

const SYNC_EVENT = "devdesk-storage-sync";

type SyncDetail = {
  key: string;
  instanceId: string;
};

// If saved data turns out to be damaged, keep a copy of it under a second
// key before it can be overwritten, so it can still be recovered by hand.
function keepCopyOfDamagedData(key: string, rawText: string) {
  try {
    localStorage.setItem(`${key}.invalid-backup`, rawText);
  } catch {
    // Nothing more can be done if even this can't be saved.
  }
}

function readStoredValue<T>(key: string, initialValue: T): T {
  let savedValue: string | null;

  try {
    savedValue = localStorage.getItem(key);
  } catch {
    // Some browsers block storage completely (for example in strict privacy
    // modes). The app still works for the session, just without saving.
    return initialValue;
  }

  if (!savedValue) {
    return initialValue;
  }

  let parsed: unknown;

  try {
    parsed = JSON.parse(savedValue);
  } catch {
    keepCopyOfDamagedData(key, savedValue);
    return initialValue;
  }

  // Never trust what comes out of storage: it could be old, edited by hand or
  // damaged. Check its shape before any component is allowed to use it.
  const result = repairStoredValue(key, parsed);

  switch (result.status) {
    case "invalid":
      keepCopyOfDamagedData(key, savedValue);
      return initialValue;
    case "repaired":
      keepCopyOfDamagedData(key, savedValue);
      return result.value as T;
    case "ok":
      return result.value as T;
    default:
      return parsed as T;
  }
}

export function useLocalStorage<T>(key: string, initialValue: T) {
  // Stable, unique ID per component instance — safe to read during
  // render, unlike a manual ref/counter.
  const instanceId = useId();

  // Neither of these is ever read during render — only inside effects
  // and event handlers — so they don't trip the refs-during-render rule.
  const isFirstRun = useRef(true);
  const isSyncUpdate = useRef(false);

  const [value, setValue] = useState<T>(() =>
    readStoredValue(key, initialValue),
  );

  useEffect(() => {
    // Nothing actually changed yet on mount — just skip announcing it.
    if (isFirstRun.current) {
      isFirstRun.current = false;
      return;
    }

    // This update arrived FROM another instance's broadcast — the data
    // is already correct in localStorage, so writing and re-announcing
    // it here is exactly what caused the infinite ping-pong between
    // two components sharing the same key. Skip it, once, then reset.
    if (isSyncUpdate.current) {
      isSyncUpdate.current = false;
      return;
    }

    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // Storage is full or blocked. Tell the app so it can warn you, and keep
      // the new value in memory so the screen stays correct for now. Nothing
      // is announced to the other copies, because the saved data is unchanged.
      window.dispatchEvent(
        new CustomEvent(STORAGE_ERROR_EVENT, { detail: { key } }),
      );
      return;
    }

    window.dispatchEvent(
      new CustomEvent<SyncDetail>(SYNC_EVENT, { detail: { key, instanceId } }),
    );
  }, [key, value, instanceId]);

  useEffect(() => {
    function handleSync(event: Event) {
      const { key: changedKey, instanceId: sourceId } = (
        event as CustomEvent<SyncDetail>
      ).detail;

      if (changedKey === key && sourceId !== instanceId) {
        isSyncUpdate.current = true;
        setValue(readStoredValue(key, initialValue));
      }
    }

    window.addEventListener(SYNC_EVENT, handleSync);
    return () => window.removeEventListener(SYNC_EVENT, handleSync);
  }, [key, instanceId]);

  return [value, setValue] as const;
}
