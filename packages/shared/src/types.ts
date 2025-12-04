export interface Guide {
  id: string;
  name: string;
  description?: string;
  domain: string;
  status: GuideStatus;
  theme: GuideTheme;
  steps: Step[];
  publishedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

export type GuideStatus = "RECORDING" | "DRAFT" | "PUBLISHED" | "ARCHIVED";

export interface Step {
  id: string;
  order: number;
  selector: string;
  selectorMeta: SelectorMeta;
  action: StepAction;
  title: string;
  description?: string;
  screenshotUrl?: string;
  position?: ElementPosition;
  pageUrl: string;
}

export type StepAction = "CLICK" | "INPUT" | "NAVIGATE" | "SCROLL" | "HOVER";

export interface SelectorMeta {
  tagName: string;
  id?: string;
  classes: string[];
  text?: string;
  xpath?: string;
  ariaLabel?: string;
  dataTestId?: string;
  attributes: Record<string, string>;
}

export interface ElementPosition {
  top: number;
  left: number;
  width: number;
  height: number;
}

export interface GuideTheme {
  primaryColor?: string;
  backgroundColor?: string;
  textColor?: string;
  highlightColor?: string;
  overlayOpacity?: number;
  borderRadius?: number;
  tooltipPosition?: "auto" | "top" | "bottom" | "left" | "right";
  showProgressBar?: boolean;
  showStepNumbers?: boolean;
}

export type AnalyticsEvent =
  | "VIEW"
  | "START"
  | "STEP_VIEW"
  | "COMPLETE"
  | "DROP_OFF"
  | "SKIP";

export interface AnalyticsPayload {
  guideId: string;
  sessionId: string;
  event: AnalyticsEvent;
  stepOrder?: number;
  metadata?: Record<string, unknown>;
}

export type Plan = "FREE" | "PRO" | "TEAM";

export interface PlanFeatures {
  name: string;
  guides: number;
  analytics: "basic" | "full";
  watermark: boolean;
  seats?: number;
  price: number;
}
