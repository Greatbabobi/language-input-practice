import { createInitialAppState } from "../domain/seed";
import type { AppState } from "../domain/types";

export const STORAGE_KEY = "ielts-corpus-practice:v1";

function isAppState(value: unknown): value is AppState {
  if (!value || typeof value !== "object") return false;
  const candidate = value as Partial<AppState>;
  return candidate.version === 1 && Array.isArray(candidate.students) && Array.isArray(candidate.corpusCards);
}

export function saveAppState(state: AppState): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

export function loadAppState(): AppState {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) {
    const seed = createInitialAppState();
    saveAppState(seed);
    return seed;
  }

  try {
    const parsed = JSON.parse(raw) as unknown;
    if (isAppState(parsed)) return parsed;
  } catch {
    localStorage.removeItem(STORAGE_KEY);
  }

  const seed = createInitialAppState();
  saveAppState(seed);
  return seed;
}

export function resetAppState(): AppState {
  const seed = createInitialAppState();
  saveAppState(seed);
  return seed;
}

export function exportAppState(state: AppState): string {
  return JSON.stringify(state, null, 2);
}

export function importAppState(serialized: string): AppState {
  const parsed = JSON.parse(serialized) as unknown;
  if (!isAppState(parsed)) throw new Error("导入数据不是有效的语料练习数据。");
  saveAppState(parsed);
  return parsed;
}
