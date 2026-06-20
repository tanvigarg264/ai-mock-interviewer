const BASE = '/api';

async function requestJson(path, options) {
  const r = await fetch(`${BASE}${path}`, options);
  let data = null;

  try {
    data = await r.json();
  } catch {
    data = {};
  }

  if (!r.ok || data.error) {
    throw new Error(data.error || `Request failed with status ${r.status}`);
  }

  return data;
}

export async function getRoles() {
  return requestJson('/roles');
}

export async function createSession(role, level, focus) {
  return requestJson('/sessions', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ role, level, focus }),
  });
}

export async function getNextQuestion(sessionId) {
  return requestJson(`/sessions/${sessionId}/question`, { method: 'POST' });
}

export async function submitAnswer(sessionId, questionId, answer) {
  return requestJson(`/sessions/${sessionId}/answer`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ questionId, answer }),
  });
}

export async function endSession(sessionId) {
  return requestJson(`/sessions/${sessionId}/end`, { method: 'POST' });
}

export async function getSession(sessionId) {
  return requestJson(`/sessions/${sessionId}`);
}

export async function getHistory() {
  return requestJson('/history');
}
