let overlayElement: HTMLDivElement | null = null;
let highlightEl: HTMLDivElement | null = null;

export function showRecordingOverlay(guideName: string, stepCount: number): void {
  if (overlayElement) {
    updateStepCount(stepCount);
    return;
  }

  overlayElement = document.createElement("div");
  overlayElement.id = "onboardflow-recording-overlay";
  overlayElement.innerHTML = `
    <div class="onboardflow-recording-badge">
      <span class="onboardflow-recording-dot"></span>
      <span class="onboardflow-recording-text">Recording: ${guideName}</span>
      <span class="onboardflow-step-count">${stepCount} steps</span>
      <button id="onboardflow-stop-btn" class="onboardflow-stop-btn">Stop</button>
    </div>
  `;

  document.body.appendChild(overlayElement);

  const stopBtn = document.getElementById("onboardflow-stop-btn");
  stopBtn?.addEventListener("click", () => {
    chrome.runtime.sendMessage({ type: "STOP_RECORDING" });
  });
}

export function updateStepCount(count: number): void {
  const countEl = overlayElement?.querySelector(".onboardflow-step-count");
  if (countEl) {
    countEl.textContent = `${count} steps`;
  }
}

export function hideRecordingOverlay(): void {
  overlayElement?.remove();
  overlayElement = null;
}

export function highlightElement(element: Element): void {
  removeHighlight();

  const rect = element.getBoundingClientRect();
  highlightEl = document.createElement("div");
  highlightEl.id = "onboardflow-highlight";
  highlightEl.style.cssText = `
    position: fixed;
    top: ${rect.top - 4}px;
    left: ${rect.left - 4}px;
    width: ${rect.width + 8}px;
    height: ${rect.height + 8}px;
    border: 2px solid #3b82f6;
    border-radius: 4px;
    background: rgba(59, 130, 246, 0.1);
    pointer-events: none;
    z-index: 999998;
    transition: all 0.15s ease;
  `;

  document.body.appendChild(highlightEl);
}

export function removeHighlight(): void {
  highlightEl?.remove();
  highlightEl = null;
}

export function showClickFeedback(x: number, y: number): void {
  const feedback = document.createElement("div");
  feedback.style.cssText = `
    position: fixed;
    top: ${y}px;
    left: ${x}px;
    width: 20px;
    height: 20px;
    background: rgba(59, 130, 246, 0.5);
    border-radius: 50%;
    pointer-events: none;
    z-index: 999999;
    transform: translate(-50%, -50%) scale(0);
    animation: onboardflow-click-ripple 0.4s ease-out forwards;
  `;

  document.body.appendChild(feedback);

  setTimeout(() => {
    feedback.remove();
  }, 400);
}
