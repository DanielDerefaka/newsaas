type AnalyticsEvent = "VIEW" | "START" | "STEP_VIEW" | "COMPLETE" | "DROP_OFF" | "SKIP";

const API_BASE =
  typeof window !== "undefined" && window.location.hostname === "localhost"
    ? "http://localhost:3000/api"
    : "https://onboardflow.com/api";

export function trackEvent(
  guideId: string,
  sessionId: string,
  event: AnalyticsEvent,
  stepOrder?: number,
  metadata?: Record<string, unknown>
): void {
  const payload = {
    guideId,
    sessionId,
    event,
    stepOrder,
    metadata,
  };

  if (navigator.sendBeacon) {
    const blob = new Blob([JSON.stringify(payload)], { type: "application/json" });
    navigator.sendBeacon(`${API_BASE}/analytics/track`, blob);
  } else {
    fetch(`${API_BASE}/analytics/track`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
      keepalive: true,
    }).catch(() => {});
  }
}
