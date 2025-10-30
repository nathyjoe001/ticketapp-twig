const SESSION_NAME = "userSession";

// Save session
export function saveSession(res, user) {
  res.cookie(SESSION_NAME, JSON.stringify({ user }), { httpOnly: true });
}

// Get session
export function getSession(req) {
  const cookie = req.cookies[SESSION_NAME];
  if (!cookie) return null;
  try {
    return JSON.parse(cookie);
  } catch {
    return null;
  }
}

// Clear session
export function clearSession(res) {
  res.clearCookie(SESSION_NAME);
}
