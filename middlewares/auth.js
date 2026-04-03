import { UserModel } from "../models/userModel.js";
import { verifyToken } from "../utils/auth.js";

const COOKIE_NAME = "token";

export function cookieName() {
  return COOKIE_NAME;
}

function publicUser(user) {
  if (!user) return null;
  return {
    _id: user._id,
    name: user.name,
    email: user.email,
    role: user.role,
  };
}

export async function loadAuth(req, res, next) {
  try {
    const token = req.cookies?.[COOKIE_NAME];
    if (!token) {
      req.user = null;
      res.locals.user = null;
      res.locals.isOrganiser = false;
      res.locals.isLoggedIn = false;
      return next();
    }
    const payload = verifyToken(token);
    const user = await UserModel.findById(payload.sub);
    if (!user) {
      req.user = null;
      res.locals.user = null;
      res.locals.isOrganiser = false;
      res.locals.isLoggedIn = false;
      return next();
    }
    const safe = publicUser(user);
    req.user = safe;
    res.locals.user = safe;
    res.locals.isOrganiser = user.role === "organiser";
    res.locals.isLoggedIn = true;
    next();
  } catch {
    req.user = null;
    res.locals.user = null;
    res.locals.isOrganiser = false;
    res.locals.isLoggedIn = false;
    next();
  }
}

export function requireAuth(req, res, next) {
  if (!req.user) {
    const wantsJson =
      req.originalUrl.startsWith("/api") ||
      req.path.startsWith("/api") ||
      req.accepts("json") === "json";
    if (wantsJson) {
      return res.status(401).json({ error: "Authentication required" });
    }
    if (req.accepts("html")) {
      return res.redirect(`/login?next=${encodeURIComponent(req.originalUrl)}`);
    }
    return res.status(401).json({ error: "Authentication required" });
  }
  next();
}

export function requireStudentBooking(req, res, next) {
  const wantsJson =
    req.originalUrl.startsWith("/api") ||
    req.path.startsWith("/api") ||
    req.accepts("json") === "json";

  if (!req.user) {
    if (wantsJson) {
      return res.status(401).json({ error: "Authentication required" });
    }
    if (req.accepts("html")) {
      return res.redirect(`/login?next=${encodeURIComponent(req.originalUrl)}`);
    }
    return res.status(401).json({ error: "Authentication required" });
  }
  if (req.user.role === "organiser") {
    if (wantsJson) {
      return res.status(403).json({ error: "Organiser accounts cannot place bookings" });
    }
    if (req.accepts("html")) {
      return res.status(403).render("error", {
        title: "Not allowed",
        message: "Organiser accounts cannot place bookings. Use a student account.",
      });
    }
    return res.status(403).json({ error: "Organiser accounts cannot place bookings" });
  }
  next();
}

export function requireOrganiser(req, res, next) {
  if (!req.user || req.user.role !== "organiser") {
    if (req.accepts("html")) {
      return res.status(403).render("error", {
        title: "Access denied",
        message: "Organiser login required.",
      });
    }
    return res.status(403).json({ error: "Organiser access required" });
  }
  next();
}
