import { type ErrorRequestHandler } from "express";
import env from "../config/env.ts";
import { AppError, type SerializedError } from "../utils/app-error.ts";
import logger from "../utils/logger.ts";
import HttpStatus from "../constants/http-status.ts";
import ErrorCode from "../constants/error-codes.ts";

const IS_PRODUCTION = env.NODE_ENV === "production";

const normalizeError = (err: unknown): AppError => {
  // Already one of ours → pass through
  if (err instanceof AppError) return err;

  if (err instanceof Error) {
    // ── JWT ────────────────────────────────────────────────────────────────
    if (err.name === "TokenExpiredError") {
      return new AppError(
        "Token has expired",
        HttpStatus.UNAUTHORIZED,
        ErrorCode.TOKEN_EXPIRED,
      );
    }
    if (err.name === "JsonWebTokenError") {
      return new AppError(
        "Invalid token",
        HttpStatus.UNAUTHORIZED,
        ErrorCode.TOKEN_INVALID,
      );
    }
    // ── SyntaxError (malformed JSON body) ─────────────────────────────────
    if (err instanceof SyntaxError && "body" in err) {
      return new AppError(
        "Malformed JSON body",
        HttpStatus.BAD_REQUEST,
        ErrorCode.INVALID_FORMAT,
      );
    }
  }
  // Unknown / programmer error — isOperational = false
  return new AppError(
    IS_PRODUCTION ? "Unexpected Error Occured" : String(err),
    HttpStatus.INTERNAL_SERVER_ERROR,
    ErrorCode.INTERNAL_SERVER_ERROR,
    false,
  );
};

const globalErrorHandler: ErrorRequestHandler = (err, req, res, _next) => {
  const appError = normalizeError(err);
  const requestId = res.locals["requestId"];

  const logMeta = {
    requestId,
    method: req.method,
    path: req.originalUrl,
    statusCode: appError.statusCode,
    errorCode: appError.code,
    isOperational: appError.isOperational,
    stack: appError.stack,
  };

  appError.isOperational
    ? logger.warn(logMeta, `[${appError.code}] ${appError.message}`)
    : logger.error(logMeta, `[UNHANDLED] ${appError.message}`);

  const body: SerializedError = {
    success: false,
    error: {
      code: appError.code,
      message: appError.isOperational
        ? appError.message
        : 'An unexpected error occurred',
      statusCode: appError.statusCode,
      ...(appError.details && { details: appError.details }),
      ...(!IS_PRODUCTION && { stack: appError.stack }),
      ...(requestId && { requestId }),
      timestamp: new Date().toISOString(),
      path: req.originalUrl,
    },
  };

  return res.status(appError.statusCode).json(body);
};

export default globalErrorHandler;
