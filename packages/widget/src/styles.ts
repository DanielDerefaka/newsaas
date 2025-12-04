let stylesInjected = false;

export function injectStyles(): void {
  if (stylesInjected) return;
  stylesInjected = true;

  const style = document.createElement("style");
  style.id = "onboardflow-styles";
  style.textContent = `
    .onboardflow-tooltip {
      position: fixed;
      z-index: 999999;
      background: var(--of-bg, #ffffff);
      border-radius: var(--of-radius, 8px);
      box-shadow: 0 4px 20px rgba(0, 0, 0, 0.15);
      max-width: 320px;
      min-width: 280px;
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      opacity: 0;
      transform: translateY(8px);
      transition: opacity 0.2s ease, transform 0.2s ease;
    }

    .onboardflow-tooltip-visible {
      opacity: 1;
      transform: translateY(0);
    }

    .onboardflow-tooltip[data-position="top"] {
      transform: translateY(-8px);
    }

    .onboardflow-tooltip[data-position="top"].onboardflow-tooltip-visible {
      transform: translateY(0);
    }

    .onboardflow-progress {
      height: 3px;
      background: #e5e7eb;
      border-radius: var(--of-radius, 8px) var(--of-radius, 8px) 0 0;
      overflow: hidden;
    }

    .onboardflow-progress-bar {
      height: 100%;
      background: var(--of-primary, #3b82f6);
      transition: width 0.3s ease;
    }

    .onboardflow-close {
      position: absolute;
      top: 8px;
      right: 8px;
      width: 24px;
      height: 24px;
      border: none;
      background: transparent;
      color: #9ca3af;
      font-size: 18px;
      cursor: pointer;
      border-radius: 4px;
      display: flex;
      align-items: center;
      justify-content: center;
      transition: background 0.2s, color 0.2s;
    }

    .onboardflow-close:hover {
      background: #f3f4f6;
      color: #4b5563;
    }

    .onboardflow-content {
      padding: 16px 16px 12px;
    }

    .onboardflow-title {
      margin: 0 0 6px 0;
      font-size: 15px;
      font-weight: 600;
      color: var(--of-text, #111827);
      padding-right: 24px;
    }

    .onboardflow-description {
      margin: 0;
      font-size: 13px;
      color: #6b7280;
      line-height: 1.5;
    }

    .onboardflow-footer {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 12px 16px;
      border-top: 1px solid #f3f4f6;
    }

    .onboardflow-step-info {
      font-size: 12px;
      color: #9ca3af;
    }

    .onboardflow-buttons {
      display: flex;
      gap: 8px;
    }

    .onboardflow-btn {
      padding: 6px 14px;
      border-radius: 6px;
      font-size: 13px;
      font-weight: 500;
      cursor: pointer;
      transition: all 0.2s;
      border: none;
    }

    .onboardflow-btn-primary {
      background: var(--of-primary, #3b82f6);
      color: white;
    }

    .onboardflow-btn-primary:hover {
      filter: brightness(0.9);
    }

    .onboardflow-btn-secondary {
      background: #f3f4f6;
      color: #4b5563;
    }

    .onboardflow-btn-secondary:hover {
      background: #e5e7eb;
    }

    .onboardflow-watermark {
      display: block;
      text-align: center;
      padding: 8px;
      font-size: 10px;
      color: #9ca3af;
      text-decoration: none;
      border-top: 1px solid #f3f4f6;
    }

    .onboardflow-watermark:hover {
      color: var(--of-primary, #3b82f6);
    }

    .onboardflow-overlay {
      transition: clip-path 0.3s ease;
    }

    .onboardflow-highlight {
      animation: onboardflow-pulse 2s infinite;
    }

    @keyframes onboardflow-pulse {
      0% {
        box-shadow: 0 0 0 4px rgba(59, 130, 246, 0.2);
      }
      50% {
        box-shadow: 0 0 0 8px rgba(59, 130, 246, 0.1);
      }
      100% {
        box-shadow: 0 0 0 4px rgba(59, 130, 246, 0.2);
      }
    }
  `;

  document.head.appendChild(style);
}
