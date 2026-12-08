import { SignJWT, jwtVerify } from "jose";
import { timingSafeEqual } from "crypto";
import { cookies } from "next/headers";

export const SESSION_COOKIE = "gulfam_session";
const MAX_AGE_SECONDS = 60 * 60 * 12; // 12 hours

function getSecret(): Uint8Array {
  const secret = process.env.JWT_SECRET || "insecure-dev-secret-change-me";
  return new TextEncoder().encode(secret);
}

export async function createSession(username: string): Promise<string> {
  return new SignJWT({ role: "admin" })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(username)
    .setIssuedAt()
    .setExpirationTime(`${MAX_AGE_SECONDS}s`)
    .sign(getSecret());
}

export async function verifySessionToken(token?: string | null) {
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, getSecret());
    return {
      username: String(payload.sub || "admin"),
      role: String(payload.role || "admin"),
    };
  } catch {
    return null;
  }
}

export async function getSession() {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE)?.value;
  return verifySessionToken(token);
}

export const SESSION_MAX_AGE = MAX_AGE_SECONDS;

export function checkCredentials(username: string, password: string): boolean {
  const expectedUser = process.env.ADMIN_USERNAME || "admin";
  const expectedPass = process.env.ADMIN_PASSWORD || "admin123";
  const a = Buffer.from(String(username));
  const b = Buffer.from(String(expectedUser));
  const c = Buffer.from(String(password));
  const d = Buffer.from(String(expectedPass));
  const userOk = a.length === b.length && timingSafeEqual(a, b);
  const passOk = c.length === d.length && timingSafeEqual(c, d);
  return userOk && passOk;
}
