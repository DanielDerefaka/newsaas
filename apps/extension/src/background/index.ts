import { getRecordingState, setRecordingState } from "@/shared/storage";
import type { MessageType, RecordingState } from "@/shared/types";

const API_BASE = "http://localhost:3000/api";
const APP_URL = "http://localhost:3000";

// Single message listener for all message types
chrome.runtime.onMessage.addListener((message: any, _sender, sendResponse) => {
  // Handle GET_AUTH_TOKEN first (from popup)
  if (message.type === "GET_AUTH_TOKEN") {
    getClerkSessionToken().then((token) => {
      sendResponse({ token });
    });
    return true;
  }

  // Handle other message types
  handleMessage(message as MessageType, sendResponse);
  return true;
});

// Get Clerk session token from cookies (only works in background)
async function getClerkSessionToken(): Promise<string | null> {
  try {
    const sessionCookie = await chrome.cookies.get({
      url: APP_URL,
      name: "__session",
    });
    return sessionCookie?.value || null;
  } catch (error) {
    console.error("Failed to get session cookie:", error);
    return null;
  }
}

// Stop recording API call
async function stopRecordingAPI(guideId: string): Promise<void> {
  const token = await getClerkSessionToken();
  await fetch(`${API_BASE}/guides/${guideId}`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify({ status: "DRAFT" }),
  });
}

// Wait for content script to be ready (CRXJS auto-injects it)
async function waitForContentScript(tabId: number): Promise<boolean> {
  try {
    // Ping the content script to check if it's ready
    await chrome.tabs.sendMessage(tabId, { type: "PING" });
    return true;
  } catch {
    return false;
  }
}

// Send recording state to all matching tabs
async function broadcastRecordingState(state: RecordingState): Promise<void> {
  const tabs = await chrome.tabs.query({ url: ["http://*/*", "https://*/*"] });
  for (const tab of tabs) {
    if (tab.id) {
      try {
        await chrome.tabs.sendMessage(tab.id, {
          type: "RECORDING_STATE",
          state,
        });
      } catch {
        // Content script not ready, ignore
      }
    }
  }
}

async function handleMessage(
  message: MessageType,
  sendResponse: (response: unknown) => void
) {
  switch (message.type) {
    case "START_RECORDING": {
      const state: RecordingState = {
        isRecording: true,
        currentGuideId: message.guideId,
        currentGuideName: message.guideName,
        stepCount: 0,
      };
      await setRecordingState(state);

      // Broadcast to all tabs
      await broadcastRecordingState(state);

      sendResponse({ success: true });
      break;
    }

    case "STOP_RECORDING": {
      const currentState = await getRecordingState();
      if (currentState.currentGuideId) {
        await stopRecordingAPI(currentState.currentGuideId);
      }

      const newState: RecordingState = {
        isRecording: false,
        currentGuideId: null,
        currentGuideName: null,
        stepCount: 0,
      };
      await setRecordingState(newState);

      // Broadcast to all tabs
      await broadcastRecordingState(newState);

      sendResponse({ success: true });
      break;
    }

    case "GET_RECORDING_STATE": {
      const state = await getRecordingState();
      sendResponse(state);
      break;
    }

    case "STEP_RECORDED": {
      const state = await getRecordingState();
      state.stepCount++;
      await setRecordingState(state);
      break;
    }

    default:
      sendResponse({ error: "Unknown message type" });
  }
}

// Listen for tab updates to send recording state
chrome.tabs.onUpdated.addListener(async (tabId, changeInfo, tab) => {
  if (changeInfo.status === "complete" && tab.url?.startsWith("http")) {
    const state = await getRecordingState();
    if (state.isRecording) {
      // Small delay to let content script initialize
      await new Promise((r) => setTimeout(r, 200));
      try {
        await chrome.tabs.sendMessage(tabId, {
          type: "RECORDING_STATE",
          state,
        });
      } catch {
        // Content script not ready, ignore
      }
    }
  }
});

