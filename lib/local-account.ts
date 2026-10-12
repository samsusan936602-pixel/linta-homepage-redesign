// Device-only convenience profiles; never use for server authorization.
export const PROFILE_KEY = "anhzorvena-profile-v1";
export const SESSION_KEY = "anhzorvena-session-v1";
export interface LocalProfile { name: string; email: string; salt: string; verifier: string; }
export function readProfile(): LocalProfile | null {
  const raw = localStorage.getItem(PROFILE_KEY);
  if (!raw) return null;
  const p = JSON.parse(raw);
  if (typeof p.name !== "string" || typeof p.email !== "string" || !/^[a-f0-9]{32}$/.test(p.salt) || !/^[a-f0-9]{64}$/.test(p.verifier)) throw new Error("Local profile is damaged. Clear this site's browser data to start again.");
  return p;
}
async function derive(password: string, salt: string) {
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(password), "PBKDF2", false, ["deriveBits"]);
  const bits = await crypto.subtle.deriveBits({ name: "PBKDF2", hash: "SHA-256", salt: new TextEncoder().encode(salt), iterations: 600000 }, key, 256);
  return Array.from(new Uint8Array(bits), b => b.toString(16).padStart(2, "0")).join("");
}
export async function registerLocal(name: string, email: string, password: string) {
  if (readProfile()) throw new Error("A profile already exists in this browser. Sign in or clear this site's browser data to replace it.");
  const salt = Array.from(crypto.getRandomValues(new Uint8Array(16)), b => b.toString(16).padStart(2, "0")).join("");
  const profile = { name: name.trim(), email: email.trim().toLowerCase(), salt, verifier: await derive(password, salt) };
  localStorage.setItem(PROFILE_KEY, JSON.stringify(profile));
  sessionStorage.setItem(SESSION_KEY, profile.email);
}
export async function loginLocal(email: string, password: string, remember: boolean) {
  const p = readProfile();
  if (!p || p.email !== email.trim().toLowerCase() || await derive(password, p.salt) !== p.verifier) throw new Error("Email or password does not match the profile saved in this browser.");
  localStorage.removeItem(SESSION_KEY); sessionStorage.removeItem(SESSION_KEY);
  (remember ? localStorage : sessionStorage).setItem(SESSION_KEY, p.email);
}
export function currentLocalProfile() {
  const p = readProfile();
  return p && (sessionStorage.getItem(SESSION_KEY) === p.email || localStorage.getItem(SESSION_KEY) === p.email) ? p : null;
}
export function signOutLocal() { localStorage.removeItem(SESSION_KEY); sessionStorage.removeItem(SESSION_KEY); }
export function deleteLocalProfile() { signOutLocal(); localStorage.removeItem(PROFILE_KEY); }
