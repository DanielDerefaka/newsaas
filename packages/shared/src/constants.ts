import type { PlanFeatures } from "./types";

export const PLANS: Record<string, PlanFeatures> = {
  FREE: {
    name: "Free",
    guides: 3,
    analytics: "basic",
    watermark: true,
    price: 0,
  },
  PRO: {
    name: "Pro",
    guides: Infinity,
    analytics: "full",
    watermark: false,
    price: 29,
  },
  TEAM: {
    name: "Team",
    guides: Infinity,
    analytics: "full",
    watermark: false,
    seats: 5,
    price: 79,
  },
};

export const DEFAULT_THEME = {
  primaryColor: "#3b82f6",
  backgroundColor: "#ffffff",
  textColor: "#111827",
  highlightColor: "#3b82f6",
  overlayOpacity: 0.5,
  borderRadius: 8,
  tooltipPosition: "auto" as const,
  showProgressBar: true,
  showStepNumbers: true,
};

export const STEP_ACTIONS = ["CLICK", "INPUT", "NAVIGATE", "SCROLL", "HOVER"] as const;

export const GUIDE_STATUSES = ["RECORDING", "DRAFT", "PUBLISHED", "ARCHIVED"] as const;

export const ANALYTICS_EVENTS = [
  "VIEW",
  "START",
  "STEP_VIEW",
  "COMPLETE",
  "DROP_OFF",
  "SKIP",
] as const;
