import type { ErrorRequestHandler, RequestHandler } from "express";
import { ZodError } from "zod";
import {
  JWTExpired,
  JWTInvalid,
  JWSInvalid,
  JWSSignatureVerificationFailed,
} from "jose/errors";
import env from "../config/env.ts";
import { AppError, NotFoundError } from "#/utils/app-error.js";
import logger from "#/utils/logger.js";
import { HttpStatus } from "#/constants/http-status.js";
import { ApiResponse } from "#/utils/response.js";
import { ErrorCode } from "#/constants/error-codes.js";

export const notFoundHandler: RequestHandler = (req, _res, next): void =>
  next(new NotFoundError(`Route ${req.method} ${req.originalUrl} not found`));

export const globalErrorHandler: ErrorRequestHandler = (err: Error, req, res, _next) => {
  const isProd = env.NODE_ENV === "production";
  // 1. known errors (AppError(s))
  if (err instanceof AppError) {
    const { isOperational, statusCode, code, message, details } = err;
    const safeMessage = isOperational || !isProd ? message : "Internal server error";
    const safeDetails = isOperational || !isProd ? details : undefined;
    res
      .status(statusCode)
      .json(ApiResponse.formatError(code, safeMessage, req.requestId, safeDetails));
    return;
  }
  // 2. zod errors
  if (err instanceof ZodError) {
    const formattedDetails = err.issues.map((issue) => ({
      field: issue.path.join("."),
      message: issue.message,
      code: issue.code,
    }));

    res
      .status(HttpStatus.UNPROCESSABLE_ENTITY)
      .json(
        ApiResponse.formatError(
          ErrorCode.VALIDATION_ERROR,
          "Validation failed",
          req.requestId,
          formattedDetails,
        ),
      );
    return;
  }
  // 3. JWT errors
  if (err instanceof JWTExpired) {
    res
      .status(HttpStatus.UNAUTHORIZED)
      .json(
        ApiResponse.formatError(ErrorCode.UNAUTHORIZED, "Token expired", req.requestId),
      );
    return;
  }
  if (
    [JWTInvalid, JWSInvalid, JWSSignatureVerificationFailed].some(
      (cls) => err instanceof cls,
    )
  ) {
    res
      .status(HttpStatus.UNAUTHORIZED)
      .json(
        ApiResponse.formatError(ErrorCode.UNAUTHORIZED, "Invalid token", req.requestId),
      );
    return;
  }
  // 4. unknown errors (never leak internals in production)
  logger.error("UNHANDLED ERROR:");
  logger.error({
    requestId: req.requestId,
    method: req.method,
    url: req.originalUrl,
    error: err,
  });
  res
    .status(HttpStatus.INTERNAL_SERVER_ERROR)
    .json(
      ApiResponse.formatError(
        ErrorCode.INTERNAL_SERVER_ERROR,
        "Internal Server Error",
        req.requestId,
        isProd ? undefined : { message: err.message, stack: err.stack },
      ),
    );
  return;
};
