import { generateSelector } from "./selector";
import {
  showRecordingOverlay,
  hideRecordingOverlay,
  highlightElement,
  removeHighlight,
  showClickFeedback,
  updateStepCount,
} from "./overlay";
import { addStep } from "@/shared/api";
import type { RecordingState, StepAction, ElementPosition } from "@/shared/types";

let isRecording = false;
let currentGuideId: string | null = null;
let currentGuideName: string | null = null;
let stepCount = 0;

const IGNORED_ELEMENTS = ["html", "body", "head", "script", "style", "meta", "link"];

export function startRecording(guideId: string, guideName: string): void {
  isRecording = true;
  currentGuideId = guideId;
  currentGuideName = guideName;
  stepCount = 0;

  showRecordingOverlay(guideName, stepCount);
  attachEventListeners();
}

export function stopRecording(): void {
  isRecording = false;
  currentGuideId = null;
  currentGuideName = null;
  stepCount = 0;

  hideRecordingOverlay();
  detachEventListeners();
  removeHighlight();
}

export function updateRecordingState(state: RecordingState): void {
  if (state.isRecording && state.currentGuideId && state.currentGuideName) {
    if (!isRecording) {
      startRecording(state.currentGuideId, state.currentGuideName);
    }
    stepCount = state.stepCount;
    updateStepCount(stepCount);
  } else if (!state.isRecording && isRecording) {
    stopRecording();
  }
}

function attachEventListeners(): void {
  document.addEventListener("click", handleClick, true);
  document.addEventListener("mouseover", handleMouseOver, true);
  document.addEventListener("mouseout", handleMouseOut, true);
  document.addEventListener("input", handleInput, true);
}

function detachEventListeners(): void {
  document.removeEventListener("click", handleClick, true);
  document.removeEventListener("mouseover", handleMouseOver, true);
  document.removeEventListener("mouseout", handleMouseOut, true);
  document.removeEventListener("input", handleInput, true);
}

function handleClick(event: MouseEvent): void {
  if (!isRecording || !currentGuideId) return;

  const target = event.target as HTMLElement;

  if (isIgnoredElement(target) || isRecorderElement(target)) {
    return;
  }

  event.stopPropagation();

  showClickFeedback(event.clientX, event.clientY);

  recordStep(target, "CLICK");
}

function handleMouseOver(event: MouseEvent): void {
  if (!isRecording) return;

  const target = event.target as HTMLElement;

  if (isIgnoredElement(target) || isRecorderElement(target)) {
    return;
  }

  highlightElement(target);
}

function handleMouseOut(_event: MouseEvent): void {
  if (!isRecording) return;
  removeHighlight();
}

let inputTimeout: ReturnType<typeof setTimeout> | null = null;

function handleInput(event: Event): void {
  if (!isRecording || !currentGuideId) return;

  const target = event.target as HTMLElement;

  if (isIgnoredElement(target) || isRecorderElement(target)) {
    return;
  }

  if (inputTimeout) {
    clearTimeout(inputTimeout);
  }

  inputTimeout = setTimeout(() => {
    recordStep(target, "INPUT");
  }, 500);
}

function isIgnoredElement(element: HTMLElement): boolean {
  return IGNORED_ELEMENTS.includes(element.tagName.toLowerCase());
}

function isRecorderElement(element: HTMLElement): boolean {
  return (
    element.closest("#onboardflow-recording-overlay") !== null ||
    element.closest("#onboardflow-highlight") !== null
  );
}

async function recordStep(element: HTMLElement, action: StepAction): Promise<void> {
  if (!currentGuideId) return;

  const selectorMeta = generateSelector(element);
  const rect = element.getBoundingClientRect();
  const position: ElementPosition = {
    top: rect.top,
    left: rect.left,
    width: rect.width,
    height: rect.height,
  };

  try {
    const step = await addStep(currentGuideId, {
      selector: selectorMeta.attributes?.cssSelector || selectorMeta.xpath || "",
      selectorMeta,
      action,
      pageUrl: window.location.href,
      position,
    });

    stepCount++;
    updateStepCount(stepCount);

    chrome.runtime.sendMessage({
      type: "STEP_RECORDED",
      step,
    });
  } catch (error) {
    console.error("Failed to record step:", error);
  }
}
