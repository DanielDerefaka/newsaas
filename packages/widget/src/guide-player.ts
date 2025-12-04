import { showTooltip, hideTooltip, updateTooltip } from "./tooltip";
import { showHighlight, hideHighlight } from "./highlight";
import { trackEvent } from "./analytics";

interface Guide {
  id: string;
  name: string;
  theme: Theme;
  showWatermark: boolean;
  steps: Step[];
}

interface Step {
  order: number;
  selector: string;
  selectorMeta: Record<string, unknown>;
  title: string;
  description?: string;
  action: string;
  position?: { top: number; left: number; width: number; height: number };
}

interface Theme {
  primaryColor?: string;
  backgroundColor?: string;
  textColor?: string;
  highlightColor?: string;
  overlayOpacity?: number;
  borderRadius?: number;
  showProgressBar?: boolean;
  showStepNumbers?: boolean;
}

interface PlayerOptions {
  onComplete?: () => void;
  onDismiss?: () => void;
  onStepChange?: (step: number) => void;
}

const API_BASE =
  typeof window !== "undefined" && window.location.hostname === "localhost"
    ? "http://localhost:3000/api"
    : "https://onboardflow.com/api";

export class GuidePlayer {
  private guideId: string;
  private guide: Guide | null = null;
  private currentStep = 0;
  private sessionId: string;
  private options: PlayerOptions;
  private isActive = false;

  constructor(guideId: string, options: PlayerOptions = {}) {
    this.guideId = guideId;
    this.sessionId = this.generateSessionId();
    this.options = options;
  }

  async init(): Promise<void> {
    try {
      const response = await fetch(`${API_BASE}/widget/${this.guideId}`);
      if (!response.ok) throw new Error("Failed to fetch guide");

      this.guide = await response.json();
      trackEvent(this.guideId, this.sessionId, "VIEW");
    } catch (error) {
      console.error("OnboardFlow: Failed to load guide", error);
    }
  }

  start(): void {
    if (!this.guide || this.guide.steps.length === 0) return;

    this.isActive = true;
    trackEvent(this.guideId, this.sessionId, "START");
    this.showStep(0);
  }

  stop(): void {
    this.isActive = false;
    this.cleanup();
    trackEvent(this.guideId, this.sessionId, "DROP_OFF", this.currentStep);
    this.options.onDismiss?.();
  }

  next(): void {
    if (!this.guide || !this.isActive) return;

    if (this.currentStep < this.guide.steps.length - 1) {
      this.currentStep++;
      this.showStep(this.currentStep);
    } else {
      this.complete();
    }
  }

  prev(): void {
    if (!this.guide || !this.isActive) return;

    if (this.currentStep > 0) {
      this.currentStep--;
      this.showStep(this.currentStep);
    }
  }

  goTo(step: number): void {
    if (!this.guide || !this.isActive) return;
    if (step < 0 || step >= this.guide.steps.length) return;

    this.currentStep = step;
    this.showStep(step);
  }

  private showStep(index: number): void {
    if (!this.guide) return;

    const step = this.guide.steps[index];
    const element = this.findElement(step);

    if (!element) {
      console.warn(`OnboardFlow: Element not found for step ${index}`);
      if (index < this.guide.steps.length - 1) {
        this.next();
      }
      return;
    }

    this.cleanup();

    trackEvent(this.guideId, this.sessionId, "STEP_VIEW", index);
    this.options.onStepChange?.(index);

    element.scrollIntoView({ behavior: "smooth", block: "center" });

    setTimeout(() => {
      showHighlight(element, this.guide!.theme);
      showTooltip(element, step, {
        theme: this.guide!.theme,
        currentStep: index,
        totalSteps: this.guide!.steps.length,
        showWatermark: this.guide!.showWatermark,
        onNext: () => this.next(),
        onPrev: () => this.prev(),
        onClose: () => this.stop(),
      });
    }, 300);
  }

  private findElement(step: Step): Element | null {
    const meta = step.selectorMeta as {
      id?: string;
      dataTestId?: string;
      ariaLabel?: string;
      attributes?: { cssSelector?: string };
    };

    if (meta?.id) {
      const el = document.getElementById(meta.id);
      if (el) return el;
    }

    if (meta?.dataTestId) {
      const el = document.querySelector(`[data-testid="${meta.dataTestId}"]`);
      if (el) return el;
    }

    if (meta?.ariaLabel) {
      const el = document.querySelector(`[aria-label="${meta.ariaLabel}"]`);
      if (el) return el;
    }

    if (meta?.attributes?.cssSelector) {
      try {
        const el = document.querySelector(meta.attributes.cssSelector);
        if (el) return el;
      } catch {
        // Invalid selector
      }
    }

    try {
      return document.querySelector(step.selector);
    } catch {
      return null;
    }
  }

  private complete(): void {
    this.isActive = false;
    this.cleanup();
    trackEvent(this.guideId, this.sessionId, "COMPLETE");
    this.options.onComplete?.();
  }

  private cleanup(): void {
    hideTooltip();
    hideHighlight();
  }

  private generateSessionId(): string {
    return "xxxx-xxxx-xxxx".replace(/x/g, () =>
      Math.floor(Math.random() * 16).toString(16)
    );
  }
}
