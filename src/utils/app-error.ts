import HttpStatus from "../constants/http-status.js";
import ErrorCode from "../constants/error-codes.js";

export interface SerializedError {
  success: false;
  error: {
    code: string;
    message: string;
    statusCode: number;
    /** Only populated for validation errors — an array of field-level details */
    details?: ValidationDetail[];
    /** Only in development: full stack trace */
    stack?: string;
    /** Correlation ID for tracing across services */
    requestId?: string;
    /** ISO timestamp */
    timestamp: string;
    /** The path that triggered the error */
    path?: string;
  };
}

export interface ValidationDetail {
  field: string;
  message: string;
  value?: unknown;
}

export class AppError extends Error {
  constructor(
    message: string,
    public readonly statusCode: HttpStatus = HttpStatus.INTERNAL_SERVER_ERROR,
    public readonly code: ErrorCode = ErrorCode.INTERNAL_SERVER_ERROR,
    public readonly isOperational = true,
    public readonly details?: ValidationDetail[],
  ) {
    super(message);

    // Restore prototype chain broken by extending built-ins in TS.
    Object.setPrototypeOf(this, new.target.prototype);
    // Captures a clean stack trace pointing to the throw site, not this ctor.
    Error.captureStackTrace(this, this.constructor);
  }
}

// 400 Validation/Bad request
export class BadRequestError extends AppError {
  constructor(message: string = "Bad request") {
    super(message, HttpStatus.BAD_REQUEST, ErrorCode.INVALID_INPUT);
  }
}

export class ValidationError extends AppError {
  constructor(message: string, details: ValidationDetail[]) {
    super(
      message,
      HttpStatus.BAD_REQUEST,
      ErrorCode.VALIDATION_ERROR,
      true,
      details,
    );
  }
}

// Authentication error 401
export class UnauthorizedError extends AppError {
  constructor(
    message: string = "Authentication required",
    code: ErrorCode = ErrorCode.UNAUTHORIZED,
  ) {
    super(message, HttpStatus.UNAUTHORIZED, code);
  }
}
// Authorization error 403
export class ForbiddenError extends AppError {
  constructor(
    message: string = "You do not have permission to perform this action",
  ) {
    super(message, HttpStatus.FORBIDDEN, ErrorCode.FORBIDDEN);
  }
}
// Not found error 404
export class NotFoundError extends AppError {
  constructor(message: string = "Resource not found") {
    super(message, HttpStatus.NOT_FOUND, ErrorCode.NOT_FOUND);
  }
}

export class ConflictError extends AppError {
  constructor(message: string = "Resource already exists") {
    super(message, HttpStatus.CONFLICT, ErrorCode.CONFLICT);
  }
}

export class GoneError extends AppError {
  constructor(message: string = "Resource is no longer available") {
    super(message, HttpStatus.GONE, ErrorCode.GONE);
  }
}

export class UnprocessableEntityError extends AppError {
  constructor(message: string, details?: ValidationDetail[]) {
    super(
      message,
      HttpStatus.UNPROCESSABLE_ENTITY,
      ErrorCode.VALIDATION_ERROR,
      true,
      details,
    );
  }
}

export class RateLimitError extends AppError {
  constructor(message: string = "Too many requests, please try again later") {
    super(message, HttpStatus.TOO_MANY_REQUESTS, ErrorCode.RATE_LIMIT_EXCEEDED);
  }
}

export class InternalServerError extends AppError {
  constructor(message: string = "An unexpected error occurred") {
    super(
      message,
      HttpStatus.INTERNAL_SERVER_ERROR,
      ErrorCode.INTERNAL_SERVER_ERROR,
    );
  }
}

export class ServiceUnavailableError extends AppError {
  constructor(message: string = "Service Unavailable") {
    super(message, HttpStatus.SERVICE_UNAVAILABLE, ErrorCode.SERVICE_UNAVAILABLE);
  }
}

export class ExternalServiceError extends AppError {
  constructor(message: string = "External service Error") {
    super(message, HttpStatus.BAD_GATEWAY, ErrorCode.EXTERNAL_SERVICE_ERROR);
  }
}
