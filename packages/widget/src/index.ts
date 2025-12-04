import { GuidePlayer } from "./guide-player";
import { injectStyles } from "./styles";
import { trackEvent } from "./analytics";

interface OnboardFlowConfig {
  guideId: string;
  autoStart?: boolean;
  delay?: number;
  showOn?: string;
  onComplete?: () => void;
  onDismiss?: () => void;
  onStepChange?: (step: number) => void;
}

let playerInstance: GuidePlayer | null = null;

export function init(config: OnboardFlowConfig | string): void {
  const guideId = typeof config === "string" ? config : config.guideId;
  const options: Partial<OnboardFlowConfig> = typeof config === "string" ? {} : config;

  if (options.showOn && window.location.pathname !== options.showOn) {
    return;
  }

  injectStyles();

  const startGuide = () => {
    playerInstance = new GuidePlayer(guideId, {
      onComplete: options.onComplete,
      onDismiss: options.onDismiss,
      onStepChange: options.onStepChange,
    });
    playerInstance.init();
  };

  if (options.delay) {
    setTimeout(startGuide, options.delay);
  } else if (options.autoStart !== false) {
    if (document.readyState === "complete") {
      startGuide();
    } else {
      window.addEventListener("load", startGuide);
    }
  }
}

export function start(): void {
  if (playerInstance) {
    playerInstance.start();
  }
}

export function stop(): void {
  if (playerInstance) {
    playerInstance.stop();
  }
}

export function next(): void {
  if (playerInstance) {
    playerInstance.next();
  }
}

export function prev(): void {
  if (playerInstance) {
    playerInstance.prev();
  }
}

export function goTo(step: number): void {
  if (playerInstance) {
    playerInstance.goTo(step);
  }
}

(function autoInit() {
  const script = document.currentScript as HTMLScriptElement | null;
  if (!script) return;

  const guideId = script.getAttribute("data-guide-id");
  if (!guideId) return;

  const autoStart = script.getAttribute("data-auto-start") !== "false";
  const delay = parseInt(script.getAttribute("data-delay") || "0", 10);
  const showOn = script.getAttribute("data-show-on") || undefined;

  init({
    guideId,
    autoStart,
    delay,
    showOn,
  });
})();

export { trackEvent };
