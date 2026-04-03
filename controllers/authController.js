import { UserModel } from "../models/userModel.js";
import { hashPassword, verifyPassword, signToken } from "../utils/auth.js";
import { cookieName } from "../middlewares/auth.js";

const cookieOpts = () => ({
  httpOnly: true,
  sameSite: "lax",
  secure: process.env.NODE_ENV === "production",
  maxAge: 7 * 24 * 60 * 60 * 1000,
});

export const getLoginPage = (req, res) => {
  res.render("login", {
    title: "Sign in",
    next: req.query.next || "/",
    error: null,
  });
};

export const postLogin = async (req, res, next) => {
  try {
    const { email, password, next: nextUrl } = req.body;
    const user = await UserModel.findByEmail(String(email || "").trim().toLowerCase());
    if (!user || !user.passwordHash || !verifyPassword(password, user.passwordHash)) {
      return res.status(401).render("login", {
        title: "Sign in",
        next: nextUrl || "/",
        error: "Invalid email or password.",
      });
    }
    const token = signToken(user);
    res.cookie(cookieName(), token, cookieOpts());
    res.redirect(nextUrl && String(nextUrl).startsWith("/") ? nextUrl : "/");
  } catch (err) {
    next(err);
  }
};

export const getRegisterPage = (req, res) => {
  res.render("register", {
    title: "Create account",
    error: null,
    form: { name: "", email: "" },
  });
};

export const postRegister = async (req, res, next) => {
  try {
    const name = String(req.body.name || "").trim();
    const email = String(req.body.email || "").trim().toLowerCase();
    const password = String(req.body.password || "");
    const password2 = String(req.body.password2 || "");

    if (!name || !email || !password) {
      return res.status(400).render("register", {
        title: "Create account",
        error: "Please fill in all fields.",
        form: { name, email },
      });
    }
    if (password.length < 8) {
      return res.status(400).render("register", {
        title: "Create account",
        error: "Password must be at least 8 characters.",
        form: { name, email },
      });
    }
    if (password !== password2) {
      return res.status(400).render("register", {
        title: "Create account",
        error: "Passwords do not match.",
        form: { name, email },
      });
    }

    const existing = await UserModel.findByEmail(email);
    if (existing) {
      return res.status(400).render("register", {
        title: "Create account",
        error: "An account with this email already exists.",
        form: { name, email },
      });
    }

    const user = await UserModel.create({
      name,
      email,
      role: "student",
      passwordHash: hashPassword(password),
    });
    const token = signToken(user);
    res.cookie(cookieName(), token, cookieOpts());
    res.redirect("/courses");
  } catch (err) {
    next(err);
  }
};

export const postLogout = (req, res) => {
  res.clearCookie(cookieName(), { httpOnly: true, sameSite: "lax" });
  res.redirect("/");
};
