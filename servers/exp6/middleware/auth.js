/* eslint-disable @typescript-eslint/no-require-imports */
const crypto = require("crypto");
const jwt = require("jsonwebtoken");

let cachedJwtSecret = null;

function getJwtSecret() {
  if (process.env.JWT_SECRET && process.env.JWT_SECRET.trim()) {
    return process.env.JWT_SECRET.trim();
  }

  if (process.env.NODE_ENV === "production") {
    throw new Error(
      "[exp6] FATAL: JWT_SECRET environment variable is required when NODE_ENV=production."
    );
  }

  if (!cachedJwtSecret) {
    cachedJwtSecret = crypto.randomBytes(32).toString("hex");
    console.warn(
      "[exp6] WARNING: JWT_SECRET is not set. Generated a temporary random secret for this development process."
    );
  }

  return cachedJwtSecret;
}

function createHttpError(status, message) {
  const err = new Error(message);
  err.status = status;
  return err;
}

/**
 * Signs a short-lived (1h) JWT containing user id, role, and email.
 */
function signToken(user) {
  return jwt.sign(
    {
      sub: String(user._id),
      role: user.role,
      email: user.email,
    },
    getJwtSecret(),
    { expiresIn: "1h" }
  );
}

/**
 * Verifies "Authorization: Bearer <token>" and attaches decoded claims to req.auth.
 */
function requireAuth(req, _res, next) {
  const header = req.headers.authorization;
  if (!header || !header.startsWith("Bearer ")) {
    return next(createHttpError(401, "Authentication required"));
  }

  const token = header.slice(7).trim();
  if (!token) {
    return next(createHttpError(401, "Authentication required"));
  }

  try {
    const decoded = jwt.verify(token, getJwtSecret());
    req.auth = {
      sub: String(decoded.sub),
      role: decoded.role,
      email: decoded.email,
    };
    return next();
  } catch {
    return next(createHttpError(401, "Invalid or expired token"));
  }
}

/**
 * Ensures req.auth.role is included in the allowed roles list.
 */
function requireRole(...roles) {
  return (req, _res, next) => {
    if (!req.auth) {
      return next(createHttpError(401, "Authentication required"));
    }

    if (!roles.includes(req.auth.role)) {
      return next(
        createHttpError(403, "Forbidden: admin privileges are required for this action")
      );
    }

    return next();
  };
}

module.exports = {
  getJwtSecret,
  signToken,
  requireAuth,
  requireRole,
};
