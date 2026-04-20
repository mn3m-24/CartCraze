import { rateLimit } from "express-rate-limit";
import env from "../config/env.js";

const rateLimiter = rateLimit({
  windowMs: env.RATE_LIMIT_USER_WINDOW * 1000,
  limit: env.RATE_LIMIT_USER_RPS,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  handler: (_req, _res, next) => {
    next(new Error("Too many requests, please try again later."));
  },
  skip: (_req, _res) => env.NODE_ENV === "development",
});

export default rateLimiter;
