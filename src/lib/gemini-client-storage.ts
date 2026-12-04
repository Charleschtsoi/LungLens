/** Browser sessionStorage key for optional BYOK Gemini key (cleared when tab closes). */
export const GEMINI_API_KEY_STORAGE_KEY = "lunglens_gemini_api_key";

export function readStoredGeminiApiKey(): string | undefined {
  if (typeof window === "undefined") return undefined;
  try {
    const sessionVal = window.sessionStorage.getItem(GEMINI_API_KEY_STORAGE_KEY)?.trim();
    if (sessionVal) {
      // Clean up any legacy localStorage copy so the key is never persisted across sessions.
      window.localStorage.removeItem(GEMINI_API_KEY_STORAGE_KEY);
      return sessionVal;
    }

    const legacyVal = window.localStorage.getItem(GEMINI_API_KEY_STORAGE_KEY)?.trim();
    if (legacyVal) {
      window.sessionStorage.setItem(GEMINI_API_KEY_STORAGE_KEY, legacyVal);
      window.localStorage.removeItem(GEMINI_API_KEY_STORAGE_KEY);
      return legacyVal;
    }

    return undefined;
  } catch {
    return undefined;
  }
}

export function persistStoredGeminiApiKey(value: string): void {
  if (typeof window === "undefined") return;
  try {
    const trimmed = value.trim();
    if (trimmed) {
      window.sessionStorage.setItem(GEMINI_API_KEY_STORAGE_KEY, trimmed);
    } else {
      window.sessionStorage.removeItem(GEMINI_API_KEY_STORAGE_KEY);
    }
    window.localStorage.removeItem(GEMINI_API_KEY_STORAGE_KEY);
  } catch {
    /* ignore quota / private mode */
  }
}
