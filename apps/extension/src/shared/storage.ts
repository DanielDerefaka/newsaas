import type { AuthState, RecordingState } from "./types";

const STORAGE_KEYS = {
  AUTH: "onboardflow_auth",
  RECORDING: "onboardflow_recording",
} as const;

export async function getAuthState(): Promise<AuthState> {
  const result = await chrome.storage.local.get(STORAGE_KEYS.AUTH);
  return result[STORAGE_KEYS.AUTH] || { isAuthenticated: false, token: null };
}

export async function setAuthState(state: AuthState): Promise<void> {
  await chrome.storage.local.set({ [STORAGE_KEYS.AUTH]: state });
}

export async function clearAuthState(): Promise<void> {
  await chrome.storage.local.remove(STORAGE_KEYS.AUTH);
}

export async function getRecordingState(): Promise<RecordingState> {
  const result = await chrome.storage.local.get(STORAGE_KEYS.RECORDING);
  return (
    result[STORAGE_KEYS.RECORDING] || {
      isRecording: false,
      currentGuideId: null,
      currentGuideName: null,
      stepCount: 0,
    }
  );
}

export async function setRecordingState(state: RecordingState): Promise<void> {
  await chrome.storage.local.set({ [STORAGE_KEYS.RECORDING]: state });
}

export async function clearRecordingState(): Promise<void> {
  await chrome.storage.local.remove(STORAGE_KEYS.RECORDING);
}
