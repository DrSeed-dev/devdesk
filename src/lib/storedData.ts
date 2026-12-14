import { STORAGE_KEYS } from "./storageKeys";

// Sent when the browser refuses to save something (storage full or blocked).
export const STORAGE_ERROR_EVENT = "devdesk-storage-error";

type Item = Record<string, unknown>;

export type RepairResult =
  | { status: "unchecked" } // no rules exist for this key
  | { status: "ok"; value: unknown } // everything was fine
  | { status: "repaired"; value: unknown } // some broken items were dropped
  | { status: "invalid" }; // unusable, so start fresh

function isRecord(value: unknown): value is Item {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isString(value: unknown): value is string {
  return typeof value === "string";
}

// What a single valid item looks like in each saved list.
const ITEM_RULES: Record<string, (item: Item) => boolean> = {
  [STORAGE_KEYS.todos]: (item) =>
    isString(item.id) &&
    isString(item.title) &&
    typeof item.isCompleted === "boolean",
  [STORAGE_KEYS.notes]: (item) =>
    isString(item.id) && isString(item.content) && isString(item.createdAt),
  [STORAGE_KEYS.alarms]: (item) =>
    isString(item.id) &&
    isString(item.label) &&
    typeof item.enabled === "boolean" &&
    isString(item.time) &&
    /^([01]\d|2[0-3]):[0-5]\d$/.test(item.time),
  [STORAGE_KEYS.contacts]: (item) =>
    isString(item.id) &&
    isString(item.name) &&
    isString(item.role) &&
    isString(item.note) &&
    isString(item.linkedinUrl) &&
    // Only real web links, never something like "javascript:".
    (item.linkedinUrl === "" || /^https?:\/\//i.test(item.linkedinUrl)) &&
    (item.company === undefined || isString(item.company)) &&
    (item.followUpOn === undefined ||
      (isString(item.followUpOn) &&
        (item.followUpOn === "" ||
          /^\d{4}-\d{2}-\d{2}$/.test(item.followUpOn)))),
};

// What a valid single setting looks like.
const VALUE_RULES: Record<string, (value: unknown) => boolean> = {
  [STORAGE_KEYS.weatherCity]: (value) => isString(value) && value.length <= 100,
  [STORAGE_KEYS.githubUsername]: (value) =>
    isString(value) && value.length <= 100,
};

// "hasOwn" matters: a plain "key in object" check would also say yes to names
// like "__proto__" or "toString", which a hand-made file could use.
function hasRule(rules: object, key: string) {
  return Object.prototype.hasOwnProperty.call(rules, key);
}

export function isKnownStorageKey(key: string): boolean {
  return hasRule(ITEM_RULES, key) || hasRule(VALUE_RULES, key);
}

// Strict check, used for backup files: one bad item rejects the whole file.
export function isValidStoredValue(key: string, value: unknown): boolean {
  if (hasRule(ITEM_RULES, key)) {
    const rule = ITEM_RULES[key];
    return (
      Array.isArray(value) &&
      value.every((item) => isRecord(item) && rule(item))
    );
  }

  if (hasRule(VALUE_RULES, key)) {
    return VALUE_RULES[key](value);
  }

  return false;
}

// Forgiving check, used when DevDesk reads its own saved data: keep every
// good item and drop only the broken ones, so one bad record can't take the
// whole list (or the whole app) down with it.
export function repairStoredValue(key: string, value: unknown): RepairResult {
  if (hasRule(ITEM_RULES, key)) {
    if (!Array.isArray(value)) {
      return { status: "invalid" };
    }

    const rule = ITEM_RULES[key];
    const good = value.filter((item) => isRecord(item) && rule(item));

    return good.length === value.length
      ? { status: "ok", value }
      : { status: "repaired", value: good };
  }

  if (hasRule(VALUE_RULES, key)) {
    return VALUE_RULES[key](value)
      ? { status: "ok", value }
      : { status: "invalid" };
  }

  return { status: "unchecked" };
}
