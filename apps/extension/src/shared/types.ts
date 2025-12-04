export interface Guide {
  id: string;
  name: string;
  domain: string;
  status: "RECORDING" | "DRAFT" | "PUBLISHED" | "ARCHIVED";
}

export interface Step {
  id: string;
  order: number;
  selector: string;
  selectorMeta: SelectorMeta;
  action: StepAction;
  title: string;
  description?: string;
  pageUrl: string;
  position?: ElementPosition;
  screenshotUrl?: string;
}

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

export type StepAction = "CLICK" | "INPUT" | "NAVIGATE" | "SCROLL" | "HOVER";

export interface ElementPosition {
  top: number;
  left: number;
  width: number;
  height: number;
}

export interface RecordingState {
  isRecording: boolean;
  currentGuideId: string | null;
  currentGuideName: string | null;
  stepCount: number;
}

export interface AuthState {
  isAuthenticated: boolean;
  token: string | null;
  userId?: string;
  email?: string;
  name?: string;
}

export type MessageType =
  | { type: "START_RECORDING"; guideId: string; guideName: string }
  | { type: "STOP_RECORDING" }
  | { type: "GET_RECORDING_STATE" }
  | { type: "RECORDING_STATE"; state: RecordingState }
  | { type: "STEP_RECORDED"; step: { id: string; order: number; title: string } }
  | { type: "AUTH_STATE_CHANGED"; state: AuthState };
