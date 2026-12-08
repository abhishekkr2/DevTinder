const rateLimit = require("express-rate-limit");

// Strict limiter for auth routes (login/signup) - keyed by IP since no user is logged in yet
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max:20,                    // max 5 attempts per IP in that window
  message: "Too many login attempts, please try again later",
  standardHeaders: true,
  legacyHeaders: false,
});

// General limiter for authenticated routes - keyed by user ID (must run after userAuth)
const userLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100,                  // max 100 requests per user in that window
  message: "Too many requests, please try again later",
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: (req) => req.user._id.toString(),
});

module.exports = { authLimiter, userLimiter };