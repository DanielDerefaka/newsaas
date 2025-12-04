import { updateRecordingState } from "./recorder";
import type { MessageType } from "@/shared/types";

chrome.runtime.onMessage.addListener((message: MessageType | { type: "PING" }, _sender, sendResponse) => {
  if (message.type === "PING") {
    sendResponse({ pong: true });
    return;
  }
  if (message.type === "RECORDING_STATE") {
    updateRecordingState(message.state);
  }
});

async function init(): Promise<void> {
  const state = await chrome.runtime.sendMessage({ type: "GET_RECORDING_STATE" });
  if (state) {
    updateRecordingState(state);
  }
}

init();

window.addEventListener("popstate", async () => {
  const state = await chrome.runtime.sendMessage({ type: "GET_RECORDING_STATE" });
  if (state) {
    updateRecordingState(state);
  }
});

const originalPushState = history.pushState.bind(history);
const originalReplaceState = history.replaceState.bind(history);

history.pushState = function (...args) {
  originalPushState(...args);
  init();
};

history.replaceState = function (...args) {
  originalReplaceState(...args);
  init();
};
