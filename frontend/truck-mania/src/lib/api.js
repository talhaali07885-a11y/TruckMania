const API = import.meta.env.API_BASE;

export async function api(path, options = {}) {
  const token = localStorage.getItem('tm_token');
  const headers = new Headers(options.headers);
  if (options.body) headers.set('Content-Type', 'application/json');
  if (token) headers.set('Authorization', `Bearer ${token}`);
  // Allow for Render cold starts, but bound both fetch and the body read.
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 90000);
  let response, text;
  try {
    response = await fetch(API + path, {
      ...options, headers, credentials: 'omit', signal: controller.signal,
    });
    text = await response.text();
  } catch {
    throw new Error(controller.signal.aborted
      ? 'The server took too long to respond. Please try again.'
      : 'Could not reach TruckMania. Check your connection and try again.');
  } finally {
    clearTimeout(timer);
  }

  const failure = (message) => Object.assign(new Error(message), { status: response.status });
  let payload;
  try {
    payload = text.trim() ? JSON.parse(text) : null;
  } catch {
    throw failure(`Invalid JSON from the server (HTTP ${response.status}).`);
  }
  if (!response.ok) {
    throw failure(payload?.error || `Request failed (HTTP ${response.status}).`);
  }
  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
    throw failure('Empty or invalid server response. Please try again.');
  }
  const signingIn = ['/auth/login', '/auth/signup', '/auth/register'].includes(path);
  if (signingIn && (typeof payload.token !== 'string' || !payload.token.trim())) {
    throw failure('The server did not return a session token.');
  }
  if ((signingIn || path === '/auth/me' || path === '/profile') &&
      (!payload.user?.id || !payload.user.role)) {
    throw failure('The server did not return a valid user.');
  }
  return payload;
}
