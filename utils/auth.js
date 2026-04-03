import crypto from "crypto";
import jwt from "jsonwebtoken";

const KEYLEN = 64;

export function getJwtSecret() {
  return process.env.JWT_SECRET || "dev-only-change-JWT_SECRET-in-production";
}

export function hashPassword(plain) {
  const salt = crypto.randomBytes(16).toString("hex");
  const hash = crypto.scryptSync(plain, salt, KEYLEN).toString("hex");
  return `${salt}:${hash}`;
}

export function verifyPassword(plain, stored) {
  if (!stored || typeof stored !== "string" || !stored.includes(":")) {
    return false;
  }
  const [salt, hash] = stored.split(":");
  if (!salt || !hash) return false;
  const hash2 = crypto.scryptSync(plain, salt, KEYLEN).toString("hex");
  try {
    return crypto.timingSafeEqual(Buffer.from(hash, "hex"), Buffer.from(hash2, "hex"));
  } catch {
    return false;
  }
}

export function signToken(user) {
  return jwt.sign(
    {
      sub: user._id,
      email: user.email,
      role: user.role,
    },
    getJwtSecret(),
    { expiresIn: "7d" }
  );
}

export function verifyToken(token) {
  return jwt.verify(token, getJwtSecret());
}
