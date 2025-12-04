import React, { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import { getRecordingState } from "@/shared/storage";
import { fetchGuides, checkAuthFromWebApp } from "@/shared/api";
import type { AuthState, Guide, RecordingState } from "@/shared/types";

function App() {
  const [authState, setAuthState] = useState<AuthState | null>(null);
  const [recordingState, setRecordingState] = useState<RecordingState | null>(null);
  const [guides, setGuides] = useState<Guide[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadState();
  }, []);

  async function loadState() {
    try {
      // Check auth from web app (syncs cookies-based auth)
      const [auth, recording] = await Promise.all([
        checkAuthFromWebApp(),
        getRecordingState(),
      ]);

      setAuthState(auth);
      setRecordingState(recording);

      if (auth.isAuthenticated) {
        const guidesData = await fetchGuides();
        setGuides(guidesData);
      }
    } catch (error) {
      console.error("Failed to load state:", error);
    } finally {
      setLoading(false);
    }
  }

  async function handleStartRecording(guide: Guide) {
    await chrome.runtime.sendMessage({
      type: "START_RECORDING",
      guideId: guide.id,
      guideName: guide.name,
    });

    window.close();
  }

  async function handleStopRecording() {
    await chrome.runtime.sendMessage({ type: "STOP_RECORDING" });
    loadState();
  }

  function handleLogin() {
    chrome.tabs.create({
      url: import.meta.env.VITE_APP_URL || "http://localhost:3000/sign-in",
    });
  }

  function handleOpenDashboard() {
    chrome.tabs.create({
      url: import.meta.env.VITE_APP_URL || "http://localhost:3000/dashboard",
    });
  }

  if (loading) {
    return (
      <div className="popup-container">
        <Header />
        <div className="empty-state">
          <p>Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="popup-container">
      <Header />

      {!authState?.isAuthenticated ? (
        <div className="auth-section">
          <h2>Sign in to start</h2>
          <p>Connect your OnboardFlow account to record guides</p>
          <button className="btn btn-primary" onClick={handleLogin}>
            Sign in to OnboardFlow
          </button>
        </div>
      ) : (
        <>
          {recordingState?.isRecording && (
            <div className="recording-section">
              <div className="recording-header">
                <span className="recording-dot"></span>
                <span className="recording-title">Recording</span>
              </div>
              <div className="recording-info">
                {recordingState.currentGuideName} - {recordingState.stepCount} steps
              </div>
              <button className="btn btn-danger" onClick={handleStopRecording}>
                Stop Recording
              </button>
            </div>
          )}

          <div className="guides-section">
            <h3>Your Guides</h3>

            {guides.length === 0 ? (
              <div className="empty-state">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                  <path d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
                <p>No guides yet. Create one in the dashboard.</p>
              </div>
            ) : (
              <div className="guide-list">
                {guides
                  .filter((g) => g.status === "RECORDING" || g.status === "DRAFT")
                  .map((guide) => (
                    <div
                      key={guide.id}
                      className={`guide-item ${
                        recordingState?.currentGuideId === guide.id ? "active" : ""
                      }`}
                      onClick={() => {
                        if (!recordingState?.isRecording) {
                          handleStartRecording(guide);
                        }
                      }}
                    >
                      <div className="guide-info">
                        <span className="guide-name">{guide.name}</span>
                        <span className="guide-domain">{guide.domain}</span>
                      </div>
                      <span className={`guide-status ${guide.status.toLowerCase()}`}>
                        {guide.status}
                      </span>
                    </div>
                  ))}
              </div>
            )}

            <button className="btn btn-secondary" onClick={handleOpenDashboard}>
              Open Dashboard
            </button>
          </div>
        </>
      )}
    </div>
  );
}

function Header() {
  return (
    <div className="popup-header">
      <div className="popup-logo">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M15 15l-2 5L9 9l11 4-5 2zm0 0l5 5M7.188 2.239l.777 2.897M5.136 7.965l-2.898-.777M13.95 4.05l-2.122 2.122m-5.657 5.656l-2.12 2.122" />
        </svg>
      </div>
      <span className="popup-title">OnboardFlow</span>
    </div>
  );
}

const root = createRoot(document.getElementById("root")!);
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
