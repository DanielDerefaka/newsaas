import type { Guide, SelectorMeta, StepAction, ElementPosition, AuthState } from "./types";
import { getAuthState, setAuthState } from "./storage";

const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:3000/api";

// Get Clerk session token from background script
async function getClerkSessionToken(): Promise<string | null> {
  try {
    const response = await chrome.runtime.sendMessage({ type: "GET_AUTH_TOKEN" });
    return response?.token || null;
  } catch (error) {
    console.error("Failed to get session token:", error);
    return null;
  }
}

export async function checkAuthFromWebApp(): Promise<AuthState> {
  try {
    const sessionToken = await getClerkSessionToken();

    if (!sessionToken) {
      return { isAuthenticated: false, token: null };
    }

    const response = await fetch(`${API_BASE}/extension/auth`, {
      headers: {
        Authorization: `Bearer ${sessionToken}`,
      },
    });

    if (!response.ok) {
      return { isAuthenticated: false, token: null };
    }

    const data = await response.json();

    if (data.authenticated && data.user) {
      const authState: AuthState = {
        isAuthenticated: true,
        token: sessionToken,
        userId: data.user.id,
        email: data.user.email,
        name: data.user.name,
      };
      await setAuthState(authState);
      return authState;
    }

    return { isAuthenticated: false, token: null };
  } catch (error) {
    console.error("Failed to check auth from web app:", error);
    return { isAuthenticated: false, token: null };
  }
}

async function getHeaders(): Promise<HeadersInit> {
  const sessionToken = await getClerkSessionToken();
  const headers: HeadersInit = {
    "Content-Type": "application/json",
  };

  if (sessionToken) {
    headers["Authorization"] = `Bearer ${sessionToken}`;
  }

  return headers;
}

export async function fetchGuides(): Promise<Guide[]> {
  const response = await fetch(`${API_BASE}/guides`, {
    headers: await getHeaders(),
  });

  if (!response.ok) {
    throw new Error("Failed to fetch guides");
  }

  return response.json();
}

export async function createGuide(data: { name: string; domain: string }): Promise<Guide> {
  const response = await fetch(`${API_BASE}/guides`, {
    method: "POST",
    headers: await getHeaders(),
    body: JSON.stringify(data),
  });

  if (!response.ok) {
    throw new Error("Failed to create guide");
  }

  return response.json();
}

export async function addStep(
  guideId: string,
  data: {
    selector: string;
    selectorMeta: SelectorMeta;
    action: StepAction;
    pageUrl: string;
    position?: ElementPosition;
    screenshotBase64?: string;
  }
): Promise<{ id: string; order: number; title: string; description?: string }> {
  const response = await fetch(`${API_BASE}/guides/${guideId}/steps`, {
    method: "POST",
    headers: await getHeaders(),
    body: JSON.stringify(data),
  });

  if (!response.ok) {
    throw new Error("Failed to add step");
  }

  return response.json();
}

export async function stopRecording(guideId: string): Promise<void> {
  await fetch(`${API_BASE}/guides/${guideId}`, {
    method: "PATCH",
    headers: await getHeaders(),
    body: JSON.stringify({ status: "DRAFT" }),
  });
}
