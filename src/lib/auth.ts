import crypto from "node:crypto";
import { cookies } from "next/headers";
import { getDb, hashPassword, toPlain } from "./db";

export const SESSION_COOKIE_NAME = "hx_admin_session";
const SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000;

export interface AdminSession {
  userId: number;
  email: string;
  exp: number;
}

function getAuthSecret(): string {
  const db = getDb();
  const row = db
    .prepare("SELECT value FROM site_settings WHERE key = ?")
    .get("auth_secret");
  if (row && typeof row.value === "string") {
    return row.value;
  }
  const secret = crypto.randomBytes(32).toString("hex");
  db.prepare("INSERT OR REPLACE INTO site_settings (key, value) VALUES (?, ?)").run(
    "auth_secret",
    secret
  );
  return secret;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  const parts = storedHash.split(":");
  if (parts.length !== 2) return false;
  const [salt, keyHex] = parts;
  if (!salt || !keyHex) return false;
  const keyBuf = Buffer.from(keyHex, "hex");
  const derivedBuf = crypto.scryptSync(password, salt, 64);
  if (keyBuf.length !== derivedBuf.length) return false;
  return crypto.timingSafeEqual(keyBuf, derivedBuf);
}

export function signSessionToken(session: Omit<AdminSession, "exp">): string {
  const payload: AdminSession = {
    ...session,
    exp: Date.now() + SESSION_TTL_MS,
  };
  const encoded = Buffer.from(JSON.stringify(payload), "utf8").toString("base64url");
  const signature = crypto
    .createHmac("sha256", getAuthSecret())
    .update(encoded)
    .digest("base64url");
  return `${encoded}.${signature}`;
}

export function verifySessionToken(token: string | undefined): AdminSession | null {
  if (!token) return null;
  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [encoded, providedSig] = parts;
  if (!encoded || !providedSig) return null;

  const expectedSig = crypto
    .createHmac("sha256", getAuthSecret())
    .update(encoded)
    .digest("base64url");

  const providedBuf = Buffer.from(providedSig, "utf8");
  const expectedBuf = Buffer.from(expectedSig, "utf8");
  if (
    providedBuf.length !== expectedBuf.length ||
    !crypto.timingSafeEqual(providedBuf, expectedBuf)
  ) {
    return null;
  }

  try {
    const parsed = JSON.parse(
      Buffer.from(encoded, "base64url").toString("utf8")
    ) as AdminSession;
    if (!parsed || typeof parsed.userId !== "number" || typeof parsed.exp !== "number") {
      return null;
    }
    if (parsed.exp < Date.now()) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export async function getAdminSession(): Promise<AdminSession | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  return verifySessionToken(token);
}

export async function requireAdmin(): Promise<AdminSession> {
  const session = await getAdminSession();
  if (!session) {
    throw new Error("UNAUTHORIZED");
  }
  return session;
}

export function authenticateUser(email: string, password: string) {
  const db = getDb();
  const raw = db
    .prepare("SELECT id, email, password_hash FROM users WHERE LOWER(email) = LOWER(?)")
    .get(email.trim());
  if (!raw) return null;
  const user = toPlain<{ id: number; email: string; password_hash: string }>(raw);
  if (!verifyPassword(password, user.password_hash)) {
    return null;
  }
  return { id: user.id, email: user.email };
}

export function updateAdminCredentials(
  userId: number,
  currentPassword: string,
  newEmail?: string,
  newPassword?: string
): { ok: boolean; error?: string; email?: string } {
  const db = getDb();
  const raw = db
    .prepare("SELECT id, email, password_hash FROM users WHERE id = ?")
    .get(userId);
  if (!raw) {
    return { ok: false, error: "User account not found." };
  }
  const user = toPlain<{ id: number; email: string; password_hash: string }>(raw);
  if (!verifyPassword(currentPassword, user.password_hash)) {
    return { ok: false, error: "Current password is incorrect." };
  }

  const targetEmail = newEmail?.trim() ? newEmail.trim() : user.email;
  const targetHash =
    newPassword && newPassword.length >= 6
      ? hashPassword(newPassword)
      : user.password_hash;

  if (newPassword && newPassword.length > 0 && newPassword.length < 6) {
    return { ok: false, error: "New password must be at least 6 characters." };
  }

  db.prepare("UPDATE users SET email = ?, password_hash = ? WHERE id = ?").run(
    targetEmail,
    targetHash,
    userId
  );

  return { ok: true, email: targetEmail };
}
