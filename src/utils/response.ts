import type { Request, NextFunction, Response } from "express";
import { HttpStatus } from "../constants/http-status.js";

export interface ResponseMeta {
  page?: number;
  limit?: number;
  total?: number;
  totalPages?: number;
  [key: string]: unknown;
}

export interface ApiResponseShape<T> {
  success: true;
  data: T;
  message: string;
  meta?: ResponseMeta;
  requestId: string;
  timestamp: string;
}

export interface ApiErrorShape {
  success: false;
  error: {
    code: string;
    message: string;
    details?: unknown;
  };
  requestId: string;
  timestamp: string;
}

export class ApiResponse {
  private static formatSuccess<T>(
    data: T,
    message: string,
    requestId: string,
    meta?: ResponseMeta,
  ): ApiResponseShape<T> {
    return {
      success: true,
      data,
      message,
      ...(meta !== undefined && { meta }),
      requestId,
      timestamp: new Date().toISOString(),
    };
  }

  static formatError(
    code: string,
    message: string,
    requestId: string,
    details?: unknown,
  ): ApiErrorShape {
    return {
      success: false,
      error: { code, message, details },
      requestId,
      timestamp: new Date().toISOString(),
    };
  }

  // middleware to augment res with named helpers
  static enhance() {
    return (req: Request, res: Response, next: NextFunction): void => {
      res.ok = <T>(data: T, message = "Success", meta?: ResponseMeta) =>
        res
          .status(HttpStatus.OK)
          .json(ApiResponse.formatSuccess(data, message, req.requestId, meta));

      res.created = <T>(data: T, message = "Created successfully") =>
        res
          .status(HttpStatus.CREATED)
          .json(ApiResponse.formatSuccess(data, message, req.requestId));

      res.noContent = () => res.status(HttpStatus.NO_CONTENT).send();

      res.paginated = <T>(
        data: T[],
        page: number,
        limit: number,
        total: number,
        message = "Success",
      ) => {
        const meta: ResponseMeta = {
          page,
          limit,
          total,
          totalPages: Math.ceil(total / limit),
        };
        return res
          .status(HttpStatus.OK)
          .json(ApiResponse.formatSuccess(data, message, req.requestId, meta));
      };

      next(); // to the next middleware
    };
  }
}
