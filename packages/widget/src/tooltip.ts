interface Theme {
  primaryColor?: string;
  backgroundColor?: string;
  textColor?: string;
  borderRadius?: number;
  showProgressBar?: boolean;
  showStepNumbers?: boolean;
}

interface Step {
  title: string;
  description?: string;
}

interface TooltipOptions {
  theme: Theme;
  currentStep: number;
  totalSteps: number;
  showWatermark: boolean;
  onNext: () => void;
  onPrev: () => void;
  onClose: () => void;
}

let tooltipElement: HTMLDivElement | null = null;

export function showTooltip(
  targetElement: Element,
  step: Step,
  options: TooltipOptions
): void {
  hideTooltip();

  const {
    theme,
    currentStep,
    totalSteps,
    showWatermark,
    onNext,
    onPrev,
    onClose,
  } = options;

  const isLastStep = currentStep === totalSteps - 1;

  tooltipElement = document.createElement("div");
  tooltipElement.className = "onboardflow-tooltip";
  tooltipElement.style.cssText = `
    --of-primary: ${theme.primaryColor || "#3b82f6"};
    --of-bg: ${theme.backgroundColor || "#ffffff"};
    --of-text: ${theme.textColor || "#111827"};
    --of-radius: ${theme.borderRadius || 8}px;
  `;

  tooltipElement.innerHTML = `
    ${
      theme.showProgressBar !== false
        ? `<div class="onboardflow-progress">
            <div class="onboardflow-progress-bar" style="width: ${((currentStep + 1) / totalSteps) * 100}%"></div>
          </div>`
        : ""
    }
    <button class="onboardflow-close" aria-label="Close">&times;</button>
    <div class="onboardflow-content">
      <h4 class="onboardflow-title">${escapeHtml(step.title)}</h4>
      ${step.description ? `<p class="onboardflow-description">${escapeHtml(step.description)}</p>` : ""}
    </div>
    <div class="onboardflow-footer">
      <span class="onboardflow-step-info">
        ${theme.showStepNumbers !== false ? `${currentStep + 1} / ${totalSteps}` : ""}
      </span>
      <div class="onboardflow-buttons">
        ${currentStep > 0 ? '<button class="onboardflow-btn onboardflow-btn-secondary onboardflow-prev">Back</button>' : ""}
        <button class="onboardflow-btn onboardflow-btn-primary onboardflow-next">
          ${isLastStep ? "Done" : "Next"}
        </button>
      </div>
    </div>
    ${showWatermark ? '<a href="https://onboardflow.com" target="_blank" class="onboardflow-watermark">Powered by OnboardFlow</a>' : ""}
  `;

  document.body.appendChild(tooltipElement);

  positionTooltip(targetElement);

  tooltipElement.querySelector(".onboardflow-close")?.addEventListener("click", onClose);
  tooltipElement.querySelector(".onboardflow-next")?.addEventListener("click", onNext);
  tooltipElement.querySelector(".onboardflow-prev")?.addEventListener("click", onPrev);

  requestAnimationFrame(() => {
    tooltipElement?.classList.add("onboardflow-tooltip-visible");
  });
}

export function hideTooltip(): void {
  if (tooltipElement) {
    tooltipElement.remove();
    tooltipElement = null;
  }
}

export function updateTooltip(targetElement: Element): void {
  if (tooltipElement) {
    positionTooltip(targetElement);
  }
}

function positionTooltip(targetElement: Element): void {
  if (!tooltipElement) return;

  const targetRect = targetElement.getBoundingClientRect();
  const tooltipRect = tooltipElement.getBoundingClientRect();
  const padding = 12;

  const viewportWidth = window.innerWidth;
  const viewportHeight = window.innerHeight;

  let top: number;
  let left: number;
  let position: "top" | "bottom" | "left" | "right" = "bottom";

  const spaceAbove = targetRect.top;
  const spaceBelow = viewportHeight - targetRect.bottom;
  const spaceLeft = targetRect.left;
  const spaceRight = viewportWidth - targetRect.right;

  if (spaceBelow >= tooltipRect.height + padding) {
    position = "bottom";
    top = targetRect.bottom + padding;
    left = targetRect.left + targetRect.width / 2 - tooltipRect.width / 2;
  } else if (spaceAbove >= tooltipRect.height + padding) {
    position = "top";
    top = targetRect.top - tooltipRect.height - padding;
    left = targetRect.left + targetRect.width / 2 - tooltipRect.width / 2;
  } else if (spaceRight >= tooltipRect.width + padding) {
    position = "right";
    top = targetRect.top + targetRect.height / 2 - tooltipRect.height / 2;
    left = targetRect.right + padding;
  } else {
    position = "left";
    top = targetRect.top + targetRect.height / 2 - tooltipRect.height / 2;
    left = targetRect.left - tooltipRect.width - padding;
  }

  left = Math.max(padding, Math.min(left, viewportWidth - tooltipRect.width - padding));
  top = Math.max(padding, Math.min(top, viewportHeight - tooltipRect.height - padding));

  tooltipElement.style.top = `${top}px`;
  tooltipElement.style.left = `${left}px`;
  tooltipElement.dataset.position = position;
}

function escapeHtml(text: string): string {
  const div = document.createElement("div");
  div.textContent = text;
  return div.innerHTML;
}
