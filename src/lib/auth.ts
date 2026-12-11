import crypto from "node:crypto";
import { cookies } from "next/headers";
import { getDb, hashPassword, scryptAsync, SCRYPT_PARAMS } from "./db";
import { isValidEmail } from "./security";

export const SESSION_COOKIE_NAME = "hx_admin_session";
export const SESSION_TTL_SECONDS = 24 * 60 * 60; // 24 hours
const SESSION_TTL_MS = SESSION_TTL_SECONDS * 1000;

export const MIN_PASSWORD_LENGTH = 12;
export const MAX_PASSWORD_LENGTH = 128;

// Precomputed dummy salt/hash used to equalize timing when a login email does not exist
const DUMMY_SALT = "00112233445566778899aabbccddeeff";
const DUMMY_KEY_HEX = "00".repeat(64);

export interface AdminSession {
  userId: number;
  email: string;
  tv: number;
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

export async function verifyPassword(
  password: string,
  storedHash: string
): Promise<boolean> {
  if (typeof password !== "string" || password.length === 0 || password.length > MAX_PASSWORD_LENGTH) {
    return false;
  }

  // Modern format: scrypt$N$r$p$salt$derivedHex
  if (storedHash.startsWith("scrypt$")) {
    const parts = storedHash.split("$");
    if (parts.length !== 6) return false;
    const [, nStr, rStr, pStr, salt, keyHex] = parts;
    const N = Number(nStr);
    const r = Number(rStr);
    const p = Number(pStr);
    if (!salt || !keyHex || !Number.isFinite(N) || !Number.isFinite(r) || !Number.isFinite(p)) {
      return false;
    }
    const keyBuf = Buffer.from(keyHex, "hex");
    if (keyBuf.length === 0) return false;
    const derivedBuf = await scryptAsync(password, salt, keyBuf.length, {
      N,
      r,
      p,
      maxmem: Math.max(SCRYPT_PARAMS.maxmem, 256 * N * r),
    });
    if (keyBuf.length !== derivedBuf.length) return false;
    return crypto.timingSafeEqual(keyBuf, derivedBuf);
  }

  // Legacy format: salt:keyHex (Node default N=16384, r=8, p=1)
  const parts = storedHash.split(":");
  if (parts.length !== 2) return false;
  const [salt, keyHex] = parts;
  if (!salt || !keyHex) return false;
  const keyBuf = Buffer.from(keyHex, "hex");
  if (keyBuf.length === 0) return false;
  const derivedBuf = await scryptAsync(password, salt, keyBuf.length);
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
    ) as Partial<AdminSession>;
    if (
      !parsed ||
      typeof parsed.userId !== "number" ||
      typeof parsed.exp !== "number" ||
      typeof parsed.tv !== "number" ||
      typeof parsed.email !== "string"
    ) {
      return null;
    }
    if (parsed.exp < Date.now()) {
      return null;
    }

    // Verify server-side token_version so logout & password changes revoke prior tokens
    const db = await getDb();
    const userRes = await db.query<{ email: string; token_version: number }>(
      "SELECT email, token_version FROM users WHERE id = $1",
      [parsed.userId]
    );
    const user = userRes.rows[0];
    if (!user || Number(user.token_version) !== parsed.tv) {
      return null;
    }

    return {
      userId: parsed.userId,
      email: user.email,
      tv: Number(user.token_version),
      exp: parsed.exp,
    };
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

export async function revokeUserSessions(userId: number): Promise<void> {
  const db = await getDb();
  await db.query(
    "UPDATE users SET token_version = token_version + 1 WHERE id = $1",
    [userId]
  );
}

export async function authenticateUser(email: string, password: string) {
  if (
    typeof email !== "string" ||
    typeof password !== "string" ||
    password.length === 0 ||
    password.length > MAX_PASSWORD_LENGTH
  ) {
    return null;
  }

  const db = await getDb();
  const res = await db.query<{
    id: number;
    email: string;
    password_hash: string;
    token_version: number;
  }>(
    "SELECT id, email, password_hash, token_version FROM users WHERE LOWER(email) = LOWER($1)",
    [email.trim()]
  );
  const user = res.rows[0];
  if (!user) {
    // Equalize timing to prevent email enumeration side-channel
    await verifyPassword(
      password,
      `scrypt$${SCRYPT_PARAMS.N}$${SCRYPT_PARAMS.r}$${SCRYPT_PARAMS.p}$${DUMMY_SALT}$${DUMMY_KEY_HEX}`
    ).catch(() => false);
    return null;
  }

  const valid = await verifyPassword(password, user.password_hash);
  if (!valid) {
    return null;
  }

  // Transparently upgrade legacy hashes to strengthened scrypt parameters
  if (!user.password_hash.startsWith("scrypt$")) {
    const upgraded = await hashPassword(password);
    await db
      .query("UPDATE users SET password_hash = $1 WHERE id = $2", [upgraded, user.id])
      .catch(() => undefined);
  }

  return {
    id: user.id,
    email: user.email,
    tokenVersion: Number(user.token_version ?? 1),
  };
}

export async function updateAdminCredentials(
  userId: number,
  currentPassword: string,
  newEmail?: string,
  newPassword?: string
): Promise<{ ok: boolean; error?: string; email?: string; tokenVersion?: number }> {
  if (typeof currentPassword !== "string" || currentPassword.length > MAX_PASSWORD_LENGTH) {
    return { ok: false, error: "Invalid current password." };
  }

  const db = await getDb();
  const res = await db.query<{
    id: number;
    email: string;
    password_hash: string;
    token_version: number;
  }>(
    "SELECT id, email, password_hash, token_version FROM users WHERE id = $1",
    [userId]
  );
  const user = res.rows[0];
  if (!user) {
    return { ok: false, error: "User account not found." };
  }
  if (!(await verifyPassword(currentPassword, user.password_hash))) {
    return { ok: false, error: "Current password is incorrect." };
  }

  let targetEmail = user.email;
  if (typeof newEmail === "string" && newEmail.trim().length > 0) {
    if (!isValidEmail(newEmail)) {
      return { ok: false, error: "Please enter a valid email address." };
    }
    targetEmail = newEmail.trim();
  }

  let targetHash = user.password_hash;
  if (typeof newPassword === "string" && newPassword.length > 0) {
    if (newPassword.length < MIN_PASSWORD_LENGTH) {
      return {
        ok: false,
        error: `New password must be at least ${MIN_PASSWORD_LENGTH} characters.`,
      };
    }
    if (newPassword.length > MAX_PASSWORD_LENGTH) {
      return {
        ok: false,
        error: `New password must be ${MAX_PASSWORD_LENGTH} characters or fewer.`,
      };
    }
    targetHash = await hashPassword(newPassword);
  }

  const updateRes = await db.query<{ token_version: number }>(
    `UPDATE users
     SET email = $1, password_hash = $2, token_version = token_version + 1
     WHERE id = $3
     RETURNING token_version`,
    [targetEmail, targetHash, userId]
  );

  const nextTokenVersion = Number(updateRes.rows[0]?.token_version ?? user.token_version + 1);
  return { ok: true, email: targetEmail, tokenVersion: nextTokenVersion };
}
