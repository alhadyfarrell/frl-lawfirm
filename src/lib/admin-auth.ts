import crypto from "node:crypto";
import { cookies } from "next/headers";

const COOKIE_NAME = "frl_admin_session";
const SESSION_TTL_SECONDS = 60 * 60 * 12; // 12 hours

function getAdminPassword(): string | null {
  const password = process.env.ADMIN_PASSWORD;
  if (!password || password.trim().length === 0) {
    return null;
  }
  return password.trim();
}

function getSigningSecret(): string {
  const base = process.env.ADMIN_SESSION_SECRET || process.env.ADMIN_PASSWORD || process.env.DATABASE_URL || "";
  return crypto.createHash("sha256").update(`frl-session:${base}`).digest("hex");
}

function signPayload(payloadB64: string): string {
  return crypto.createHmac("sha256", getSigningSecret()).update(payloadB64).digest("base64url");
}

export function verifyPassword(input: string): boolean {
  const expected = getAdminPassword();
  if (!expected || typeof input !== "string") {
    return false;
  }
  const inputHash = crypto.createHash("sha256").update(input).digest();
  const expectedHash = crypto.createHash("sha256").update(expected).digest();
  return crypto.timingSafeEqual(inputHash, expectedHash);
}

export function createSessionToken(): string {
  const expiresAt = Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS;
  const payloadB64 = Buffer.from(JSON.stringify({ role: "admin", exp: expiresAt })).toString("base64url");
  const signature = signPayload(payloadB64);
  return `${payloadB64}.${signature}`;
}

export function verifySessionToken(token: string | undefined): boolean {
  if (!token || !getAdminPassword()) {
    return false;
  }
  const parts = token.split(".");
  if (parts.length !== 2) {
    return false;
  }
  const [payloadB64, signature] = parts;
  const expectedSig = signPayload(payloadB64);
  const sigBuf = Buffer.from(signature);
  const expSigBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expSigBuf.length || !crypto.timingSafeEqual(sigBuf, expSigBuf)) {
    return false;
  }
  try {
    const decoded = JSON.parse(Buffer.from(payloadB64, "base64url").toString("utf8")) as {
      role?: string;
      exp?: number;
    };
    if (decoded.role !== "admin" || typeof decoded.exp !== "number") {
      return false;
    }
    return decoded.exp > Math.floor(Date.now() / 1000);
  } catch {
    return false;
  }
}

export async function isAdminAuthenticated(): Promise<boolean> {
  const cookieStore = await cookies();
  const token = cookieStore.get(COOKIE_NAME)?.value;
  return verifySessionToken(token);
}

export { COOKIE_NAME, SESSION_TTL_SECONDS };
