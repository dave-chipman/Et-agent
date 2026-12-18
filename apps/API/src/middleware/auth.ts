
import {
  createHmac,
  timingSafeEqual,
  createHash
} from "node:crypto";

import type {
  Request,
  Response,
  NextFunction
} from "express";

const COOKIE_NAME = "et_autopilot_session";
const SESSION_DURATION = 7 * 24 * 60 * 60 * 1000;

function getSessionSecret(): string {
  const secret = process.env.SESSION_SECRET?.trim();

  if (!secret || secret.length < 32) {
    throw new Error("SESSION_SECRET must contain at least 32 characters.");
  }

  return secret;
}

function sign(value: string): string {
  return createHmac("sha256", getSessionSecret())
    .update(value)
    .digest("hex");
}

function safeCompare(first: string, second: string): boolean {
  const firstHash = createHash("sha256").update(first).digest();
  const secondHash = createHash("sha256").update(second).digest();

  return timingSafeEqual(firstHash, secondHash);
}

export function verifyAccessPassword(password: string): boolean {
  const configuredPassword = process.env.APP_ACCESS_PASSWORD;

  if (!configuredPassword) {
    return false;
  }

  return safeCompare(password, configuredPassword);
}

export function createSessionToken(): string {
  const expiresAt = Date.now() + SESSION_DURATION;
  const payload = Buffer.from(
    JSON.stringify({ expiresAt })
  ).toString("base64url");

  return `${payload}.${sign(payload)}`;
}

function verifySessionToken(token: string): boolean {
  try {
    const parts = token.split(".");

    if (parts.length !== 2) return false;

    const [payload, signature] = parts;

    if (!safeCompare(signature, sign(payload))) {
      return false;
    }

    const data = JSON.parse(
      Buffer.from(payload, "base64url").toString("utf-8")
    );

    return (
      typeof data.expiresAt === "number" &&
      data.expiresAt > Date.now()
    );
  } catch {
    return false;
  }
}

export function setSessionCookie(res: Response): void {
  const secure = process.env.NODE_ENV === "production";

  res.setHeader(
    "Set-Cookie",
    `${COOKIE_NAME}=${createSessionToken()}; Path=/; HttpOnly; SameSite=Strict; Max-Age=${SESSION_DURATION / 1000}${secure ? "; Secure" : ""}`
  );
}

export function clearSessionCookie(res: Response): void {
  const secure = process.env.NODE_ENV === "production";

  res.setHeader(
    "Set-Cookie",
    `${COOKIE_NAME}=; Path=/; HttpOnly; SameSite=Strict; Max-Age=0${secure ? "; Secure" : ""}`
  );
}

export function requireAuth(
  req: Request,
  res: Response,
  next: NextFunction
): void {
  const cookieHeader = req.headers.cookie || "";

  const sessionCookie = cookieHeader
    .split(";")
    .map((part) => part.trim())
    .find((part) => part.startsWith(`${COOKIE_NAME}=`));

  const token = sessionCookie?.slice(COOKIE_NAME.length + 1);

  if (!token || !verifySessionToken(token)) {
    res.status(401).json({
      success: false,
      error: "Authentication required."
    });
    return;
  }

  next();
}
