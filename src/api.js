export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:8000";

async function request(path, { method = "GET", body, token } = {}) {
  const res = await fetch(`${API_BASE_URL}${path}`, {
    method,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });

  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    const err = new Error(data.detail || `Request failed (${res.status})`);
    err.status = res.status;
    throw err;
  }
  return res.json();
}

export const register = (name, email, password) =>
  request("/auth/register", { method: "POST", body: { name, email, password } });

export const login = (email, password) =>
  request("/auth/login", { method: "POST", body: { email, password } });

export const getMe = (token) => request("/auth/me", { token });

export const submitFeedback = (conversationId, satisfaction, token) =>
  request(`/feedback/${conversationId}`, { method: "POST", body: { satisfaction }, token });

export const getAnalyticsSummary = (token) => request("/analytics/summary", { token });

export const listSessions = (token) => request("/chat/sessions", { token });

export const getSessionMessages = (sessionId, token) =>
  request(`/chat/sessions/${sessionId}`, { token });

/**
 * Streams a chat response via SSE. EventSource can't do POST + auth headers,
 * so this hand-parses the stream via fetch + ReadableStream.
 * callbacks: { onStage(message), onToken(content), onDone(event), onError(message) }
 */
export async function streamChat(query, sessionId, token, { onStage, onToken, onDone, onError }) {
  let response;
  try {
    response = await fetch(`${API_BASE_URL}/chat/stream`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ query, session_id: sessionId }),
    });
  } catch (networkErr) {
    onError("Couldn't reach the server. Check your connection and try again.");
    return;
  }

  if (!response.ok || !response.body) {
    onError("Something went wrong starting the response. Please try again.");
    return;
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";

  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      buffer += decoder.decode(value, { stream: true });
      const parts = buffer.split("\n\n");
      buffer = parts.pop();

      for (const part of parts) {
        if (!part.startsWith("data: ")) continue;
        let event;
        try {
          event = JSON.parse(part.slice(6));
        } catch {
          continue;
        }

        if (event.type === "stage") onStage(event.message);
        else if (event.type === "token") onToken(event.content);
        else if (event.type === "done") return onDone(event);
        else if (event.type === "error") return onError(event.message);
      }
    }
  } catch (streamErr) {
    onError("Connection interrupted. Please try again.");
  }
}
