(function() {
  'use strict';

  // Get configuration from script tag
  const scriptTag = document.currentScript;
  const guideId = scriptTag?.getAttribute('data-guide-id');
  const apiBase = scriptTag?.src.replace('/widget.js', '') || 'http://localhost:3000';

  if (!guideId) {
    console.error('OnboardFlow: No guide ID provided');
    return;
  }

  // State
  let guide = null;
  let currentStep = 0;
  let isVisible = false;
  let tooltipEl = null;
  let overlayEl = null;
  let highlightEl = null;

  // Get or create session ID
  function getSessionId() {
    const key = 'onboardflow_session';
    let sessionId = localStorage.getItem(key);
    if (!sessionId) {
      sessionId = 'ses_' + Math.random().toString(36).substr(2, 9) + Date.now().toString(36);
      localStorage.setItem(key, sessionId);
    }
    return sessionId;
  }
  const sessionId = getSessionId();

  // Styles
  const styles = `
    .onboardflow-overlay {
      position: fixed;
      inset: 0;
      background: rgba(0, 0, 0, 0.5);
      z-index: 999998;
      pointer-events: none;
    }

    .onboardflow-highlight {
      position: fixed;
      border: 2px solid #3b82f6;
      border-radius: 4px;
      background: rgba(59, 130, 246, 0.1);
      z-index: 999999;
      pointer-events: none;
      transition: all 0.3s ease;
      box-shadow: 0 0 0 9999px rgba(0, 0, 0, 0.5);
    }

    .onboardflow-tooltip {
      position: fixed;
      background: white;
      border-radius: 12px;
      box-shadow: 0 10px 40px rgba(0, 0, 0, 0.15);
      z-index: 1000000;
      max-width: 320px;
      min-width: 280px;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      animation: onboardflow-fade-in 0.2s ease;
    }

    @keyframes onboardflow-fade-in {
      from { opacity: 0; transform: translateY(10px); }
      to { opacity: 1; transform: translateY(0); }
    }

    .onboardflow-tooltip-header {
      padding: 16px 16px 0;
    }

    .onboardflow-tooltip-step {
      font-size: 12px;
      color: #6b7280;
      margin-bottom: 4px;
    }

    .onboardflow-tooltip-title {
      font-size: 16px;
      font-weight: 600;
      color: #111827;
      margin: 0;
    }

    .onboardflow-tooltip-body {
      padding: 12px 16px;
    }

    .onboardflow-tooltip-description {
      font-size: 14px;
      color: #4b5563;
      margin: 0;
      line-height: 1.5;
    }

    .onboardflow-tooltip-footer {
      padding: 12px 16px 16px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 8px;
    }

    .onboardflow-tooltip-progress {
      display: flex;
      gap: 4px;
    }

    .onboardflow-tooltip-dot {
      width: 6px;
      height: 6px;
      border-radius: 50%;
      background: #e5e7eb;
    }

    .onboardflow-tooltip-dot.active {
      background: #3b82f6;
    }

    .onboardflow-tooltip-buttons {
      display: flex;
      gap: 8px;
    }

    .onboardflow-btn {
      padding: 8px 16px;
      border-radius: 6px;
      font-size: 14px;
      font-weight: 500;
      cursor: pointer;
      border: none;
      transition: all 0.15s ease;
    }

    .onboardflow-btn-secondary {
      background: #f3f4f6;
      color: #374151;
    }

    .onboardflow-btn-secondary:hover {
      background: #e5e7eb;
    }

    .onboardflow-btn-primary {
      background: #3b82f6;
      color: white;
    }

    .onboardflow-btn-primary:hover {
      background: #2563eb;
    }

    .onboardflow-watermark {
      padding: 8px 16px;
      border-top: 1px solid #f3f4f6;
      text-align: center;
    }

    .onboardflow-watermark a {
      font-size: 11px;
      color: #9ca3af;
      text-decoration: none;
    }

    .onboardflow-watermark a:hover {
      color: #6b7280;
    }

    .onboardflow-close {
      position: absolute;
      top: 12px;
      right: 12px;
      width: 24px;
      height: 24px;
      border: none;
      background: none;
      cursor: pointer;
      color: #9ca3af;
      display: flex;
      align-items: center;
      justify-content: center;
      border-radius: 4px;
    }

    .onboardflow-close:hover {
      background: #f3f4f6;
      color: #374151;
    }
  `;

  // Inject styles
  function injectStyles() {
    const styleEl = document.createElement('style');
    styleEl.textContent = styles;
    document.head.appendChild(styleEl);
  }

  // Find element by selector meta
  function findElement(step) {
    const meta = step.selectorMeta;

    // Try ID first
    if (meta?.id) {
      const el = document.getElementById(meta.id);
      if (el) return el;
    }

    // Try data-testid
    if (meta?.dataTestId) {
      const el = document.querySelector(`[data-testid="${meta.dataTestId}"]`);
      if (el) return el;
    }

    // Try aria-label
    if (meta?.ariaLabel) {
      const el = document.querySelector(`[aria-label="${meta.ariaLabel}"]`);
      if (el) return el;
    }

    // Try CSS selector from attributes
    if (meta?.attributes?.cssSelector) {
      try {
        const el = document.querySelector(meta.attributes.cssSelector);
        if (el) return el;
      } catch (e) {
        // Invalid selector
      }
    }

    // Try the main selector
    if (step.selector) {
      try {
        const el = document.querySelector(step.selector);
        if (el) return el;
      } catch (e) {
        // Invalid selector
      }
    }

    return null;
  }

  // Position tooltip relative to element
  function positionTooltip(element) {
    if (!tooltipEl || !element) return;

    const rect = element.getBoundingClientRect();
    const tooltipRect = tooltipEl.getBoundingClientRect();
    const padding = 12;

    let top, left;

    // Try to position below
    if (rect.bottom + tooltipRect.height + padding < window.innerHeight) {
      top = rect.bottom + padding;
      left = rect.left + (rect.width / 2) - (tooltipRect.width / 2);
    }
    // Try above
    else if (rect.top - tooltipRect.height - padding > 0) {
      top = rect.top - tooltipRect.height - padding;
      left = rect.left + (rect.width / 2) - (tooltipRect.width / 2);
    }
    // Try right
    else if (rect.right + tooltipRect.width + padding < window.innerWidth) {
      top = rect.top + (rect.height / 2) - (tooltipRect.height / 2);
      left = rect.right + padding;
    }
    // Try left
    else {
      top = rect.top + (rect.height / 2) - (tooltipRect.height / 2);
      left = rect.left - tooltipRect.width - padding;
    }

    // Keep within viewport
    left = Math.max(padding, Math.min(left, window.innerWidth - tooltipRect.width - padding));
    top = Math.max(padding, Math.min(top, window.innerHeight - tooltipRect.height - padding));

    tooltipEl.style.top = `${top}px`;
    tooltipEl.style.left = `${left}px`;
  }

  // Highlight element
  function highlightElement(element) {
    if (!element) return;

    const rect = element.getBoundingClientRect();

    if (!highlightEl) {
      highlightEl = document.createElement('div');
      highlightEl.className = 'onboardflow-highlight';
      document.body.appendChild(highlightEl);
    }

    highlightEl.style.top = `${rect.top - 4}px`;
    highlightEl.style.left = `${rect.left - 4}px`;
    highlightEl.style.width = `${rect.width + 8}px`;
    highlightEl.style.height = `${rect.height + 8}px`;

    // Scroll element into view
    element.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }

  // Show step
  function showStep(index) {
    if (!guide || index < 0 || index >= guide.steps.length) return;

    currentStep = index;
    const step = guide.steps[index];
    const element = findElement(step);

    if (!element) {
      console.warn(`OnboardFlow: Element not found for step ${index + 1}`);
      // Try next step, but stop if we've tried all steps
      if (index < guide.steps.length - 1) {
        showStep(index + 1);
      } else {
        console.warn('OnboardFlow: No matching elements found. Make sure you recorded steps on this page.');
        window.OnboardFlow.close();
      }
      return;
    }

    // Highlight element
    highlightElement(element);

    // Create or update tooltip
    if (!tooltipEl) {
      tooltipEl = document.createElement('div');
      tooltipEl.className = 'onboardflow-tooltip';
      document.body.appendChild(tooltipEl);
    }

    const isFirst = index === 0;
    const isLast = index === guide.steps.length - 1;

    tooltipEl.innerHTML = `
      <button class="onboardflow-close" onclick="window.OnboardFlow.close()">
        <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
          <path d="M1 1L13 13M1 13L13 1" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
        </svg>
      </button>
      <div class="onboardflow-tooltip-header">
        <div class="onboardflow-tooltip-step">Step ${index + 1} of ${guide.steps.length}</div>
        <h3 class="onboardflow-tooltip-title">${step.title || `Step ${index + 1}`}</h3>
      </div>
      ${step.description ? `
        <div class="onboardflow-tooltip-body">
          <p class="onboardflow-tooltip-description">${step.description}</p>
        </div>
      ` : ''}
      <div class="onboardflow-tooltip-footer">
        <div class="onboardflow-tooltip-progress">
          ${guide.steps.map((_, i) => `
            <div class="onboardflow-tooltip-dot ${i === index ? 'active' : ''}"></div>
          `).join('')}
        </div>
        <div class="onboardflow-tooltip-buttons">
          ${!isFirst ? `
            <button class="onboardflow-btn onboardflow-btn-secondary" onclick="window.OnboardFlow.prev()">
              Back
            </button>
          ` : ''}
          <button class="onboardflow-btn onboardflow-btn-primary" onclick="window.OnboardFlow.${isLast ? 'complete' : 'next'}()">
            ${isLast ? 'Finish' : 'Next'}
          </button>
        </div>
      </div>
      ${guide.showWatermark ? `
        <div class="onboardflow-watermark">
          <a href="https://onboardflow.com" target="_blank">Powered by OnboardFlow</a>
        </div>
      ` : ''}
    `;

    // Position tooltip after it's rendered
    requestAnimationFrame(() => {
      positionTooltip(element);
    });
  }

  // Public API
  window.OnboardFlow = {
    start: function() {
      if (!guide || guide.steps.length === 0) {
        console.error('OnboardFlow: No guide loaded or no steps');
        return;
      }
      isVisible = true;
      showStep(0);
    },

    next: function() {
      if (currentStep < guide.steps.length - 1) {
        showStep(currentStep + 1);
      }
    },

    prev: function() {
      if (currentStep > 0) {
        showStep(currentStep - 1);
      }
    },

    goTo: function(index) {
      showStep(index);
    },

    close: function() {
      isVisible = false;
      if (tooltipEl) {
        tooltipEl.remove();
        tooltipEl = null;
      }
      if (highlightEl) {
        highlightEl.remove();
        highlightEl = null;
      }
    },

    complete: function() {
      this.close();
      // Track completion
      fetch(`${apiBase}/api/widget/${guideId}/complete`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sessionId }),
      }).catch(() => {});
    }
  };

  // Initialize
  async function init() {
    injectStyles();

    try {
      const response = await fetch(`${apiBase}/api/widget/${guideId}`);
      if (!response.ok) {
        throw new Error('Failed to load guide');
      }

      guide = await response.json();

      // Track view
      fetch(`${apiBase}/api/widget/${guideId}/view`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sessionId }),
      }).catch(() => {});

      // Auto-start if guide has steps
      if (guide.steps.length > 0) {
        // Check if user has seen this guide before
        const seenKey = `onboardflow_seen_${guideId}`;
        if (!localStorage.getItem(seenKey)) {
          setTimeout(() => {
            window.OnboardFlow.start();
          }, 1000);
        }
      }
    } catch (error) {
      console.error('OnboardFlow: Failed to load guide', error);
    }
  }

  // Start when DOM is ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
