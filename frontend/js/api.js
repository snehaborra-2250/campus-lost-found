export const API = "http://localhost:3000/api";
export function token() { return localStorage.getItem("cc_token"); }
export function logout() { localStorage.removeItem("cc_token"); localStorage.removeItem("cc_user"); location.href = "login.html"; }
export async function request(path, options = {}) {
  const headers = { ...(options.headers || {}) };
  if (token()) headers.Authorization = `Bearer ${token()}`;
  if (options.body && !(options.body instanceof FormData)) headers["Content-Type"] = "application/json";
  const response = await fetch(`${API}${path}`, { ...options, headers });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.message || "Request failed");
  return data;
}
export function requireLogin() { if (!token()) location.href = "login.html"; }
export function escapeHTML(value="") { return String(value).replace(/[&<>"']/g, c => ({ "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;" }[c])); }