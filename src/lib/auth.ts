import crypto from "node:crypto";
import { cookies } from "next/headers";
import { getDb, hashPassword } from "./db";

export const SESSION_COOKIE_NAME = "hx_admin_session";
const SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000;

export interface AdminSession {
  userId: number;
  email: string;
  exp: number;
}

async function getAuthSecret(): Promise<string> {
  const envSecret = process.env.AUTH_SECRET?.trim();
  if (envSecret) {
    return envSecret;
  }

  const db = await getDb();
  const res = await db.query<{ value: string }>(
    "SELECT value FROM site_settings WHERE key = $1",
    ["auth_secret"]
  );
  if (res.rows[0]?.value) {
    return res.rows[0].value;
  }

  const secret = crypto.randomBytes(32).toString("hex");
  await db.query(
    "INSERT INTO site_settings (key, value) VALUES ($1, $2) ON CONFLICT (key) DO NOTHING",
    ["auth_secret", secret]
  );
  const reread = await db.query<{ value: string }>(
    "SELECT value FROM site_settings WHERE key = $1",
    ["auth_secret"]
  );
  return reread.rows[0]?.value ?? secret;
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

export async function signSessionToken(
  session: Omit<AdminSession, "exp">
): Promise<string> {
  const payload: AdminSession = {
    ...session,
    exp: Date.now() + SESSION_TTL_MS,
  };
  const encoded = Buffer.from(JSON.stringify(payload), "utf8").toString("base64url");
  const secret = await getAuthSecret();
  const signature = crypto
    .createHmac("sha256", secret)
    .update(encoded)
    .digest("base64url");
  return `${encoded}.${signature}`;
}

export async function verifySessionToken(
  token: string | undefined
): Promise<AdminSession | null> {
  if (!token) return null;
  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [encoded, providedSig] = parts;
  if (!encoded || !providedSig) return null;

  const secret = await getAuthSecret();
  const expectedSig = crypto
    .createHmac("sha256", secret)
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

export async function authenticateUser(email: string, password: string) {
  const db = await getDb();
  const res = await db.query<{ id: number; email: string; password_hash: string }>(
    "SELECT id, email, password_hash FROM users WHERE LOWER(email) = LOWER($1)",
    [email.trim()]
  );
  const user = res.rows[0];
  if (!user) return null;
  if (!verifyPassword(password, user.password_hash)) {
    return null;
  }
  return { id: user.id, email: user.email };
}

export async function updateAdminCredentials(
  userId: number,
  currentPassword: string,
  newEmail?: string,
  newPassword?: string
): Promise<{ ok: boolean; error?: string; email?: string }> {
  const db = await getDb();
  const res = await db.query<{ id: number; email: string; password_hash: string }>(
    "SELECT id, email, password_hash FROM users WHERE id = $1",
    [userId]
  );
  const user = res.rows[0];
  if (!user) {
    return { ok: false, error: "User account not found." };
  }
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

  await db.query("UPDATE users SET email = $1, password_hash = $2 WHERE id = $3", [
    targetEmail,
    targetHash,
    userId,
  ]);

  return { ok: true, email: targetEmail };
}
