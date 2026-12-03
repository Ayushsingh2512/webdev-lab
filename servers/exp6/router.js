/* eslint-disable @typescript-eslint/no-require-imports */
const express = require("express");
const bcrypt = require("bcryptjs");
const User = require("./models/User");
const { signToken, requireAuth, requireRole } = require("./middleware/auth");
const { createRateLimiter } = require("../lib/rateLimit");

const router = express.Router();

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const BCRYPT_COST = 10;
const authLimiter = createRateLimiter({ windowMs: 60_000, maxRequests: 20 });

function asyncHandler(fn) {
  return (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
}

function createHttpError(status, message, details) {
  const err = new Error(message);
  err.status = status;
  if (details) err.details = details;
  return err;
}

// POST /api/auth/register
router.post(
  "/auth/register",
  authLimiter,
  asyncHandler(async (req, res) => {
    const { name, email, password } = req.body ?? {};
    const details = {};

    const cleanName = typeof name === "string" ? name.trim() : "";
    const cleanEmail = typeof email === "string" ? email.trim().toLowerCase() : "";
    const rawPassword = typeof password === "string" ? password : "";

    if (!cleanName) {
      details.name = "Name is required.";
    } else if (cleanName.length > 60) {
      details.name = "Name cannot exceed 60 characters.";
    }

    if (!cleanEmail) {
      details.email = "Email is required.";
    } else if (!EMAIL_REGEX.test(cleanEmail)) {
      details.email = "Please enter a valid email address.";
    } else if (process.env.NODE_ENV === "production" && ["admin@demo.dev", "user@demo.dev"].includes(cleanEmail)) {
      details.email = "This address is reserved for a demonstration account.";
    }

    if (!rawPassword) {
      details.password = "Password is required.";
    } else if (rawPassword.length < 8) {
      details.password = "Password must be at least 8 characters.";
    } else if (bcrypt.truncates(rawPassword)) {
      details.password = "Password must be at most 72 UTF-8 bytes.";
    }

    if (Object.keys(details).length > 0) {
      throw createHttpError(400, "Validation failed", details);
    }

    const existing = await User.findOne({ email: cleanEmail }).lean();
    if (existing) {
      throw createHttpError(409, "An account with this email already exists.");
    }

    const passwordHash = await bcrypt.hash(rawPassword, BCRYPT_COST);

    // Role is always forced to "user" on self-registration
    const user = await User.create({
      name: cleanName,
      email: cleanEmail,
      passwordHash,
      role: "user",
    });

    const token = signToken(user);
    res.status(201).json({
      user: user.toSafeJSON(),
      token,
    });
  })
);

// POST /api/auth/login
router.post(
  "/auth/login",
  authLimiter,
  asyncHandler(async (req, res) => {
    const { email, password } = req.body ?? {};
    const details = {};

    const cleanEmail = typeof email === "string" ? email.trim().toLowerCase() : "";
    const rawPassword = typeof password === "string" ? password : "";

    if (!cleanEmail) {
      details.email = "Email is required.";
    }
    if (!rawPassword) {
      details.password = "Password is required.";
    }

    if (Object.keys(details).length > 0) {
      throw createHttpError(400, "Validation failed", details);
    }

    const user = await User.findOne({ email: cleanEmail }).select("+passwordHash");
    const passwordMatches = user
      ? await bcrypt.compare(rawPassword, user.passwordHash)
      : false;

    if (!user || !passwordMatches) {
      throw createHttpError(401, "Invalid email or password.");
    }

    const token = signToken(user);
    res.json({
      user: user.toSafeJSON(),
      token,
    });
  })
);

// GET /api/auth/me
router.get(
  "/auth/me",
  requireAuth,
  asyncHandler(async (req, res) => {
    const user = await User.findById(req.auth.sub);
    if (!user) {
      throw createHttpError(401, "User account no longer exists.");
    }
    res.json({ user: user.toSafeJSON() });
  })
);

// GET /api/users (admin only)
router.get(
  "/users",
  requireAuth,
  requireRole("admin"),
  asyncHandler(async (_req, res) => {
    const users = await User.find({}).sort({ createdAt: -1 });
    res.json({
      users: users.map((u) => u.toSafeJSON()),
    });
  })
);

// DELETE /api/users/:id (admin only; cannot delete self)
router.delete(
  "/users/:id",
  requireAuth,
  requireRole("admin"),
  asyncHandler(async (req, res) => {
    if (String(req.params.id) === String(req.auth.sub)) {
      throw createHttpError(400, "Admins cannot delete their own account.");
    }

    const deleted = await User.findByIdAndDelete(req.params.id);
    if (!deleted) {
      throw createHttpError(404, "User not found.");
    }

    res.status(204).send();
  })
);

module.exports = router;
