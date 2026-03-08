import { ZodType, z } from "zod";
import type { Request, Response, NextFunction } from "express";
import {
  ValidationError,
  type ValidationDetail,
} from "../utils/app-error.ts";

// Augment Express Request to include validated data
declare global {
  namespace Express {
    interface Request {
      validated?: {
        query?: unknown;
        params?: unknown;
        body?: unknown;
        headers?: unknown;
      };
    }
  }
}

const mapZodIssues = (issues: z.core.$ZodIssue[]): ValidationDetail[] =>
  issues.map((issue) => ({
    field: issue.path.length > 0 ? issue.path.join(".") : "_root",
    message: issue.message,
  }));

const validate =
  (schema: ZodType, target: "body" | "params" | "query" | "headers") =>
  (req: Request, _res: Response, next: NextFunction) => {

    const targetMap = {
      body: req.body,
      params: req.params,
      query: req.query,
      headers: req.headers,
    };

    // matching the provided target
    const value = targetMap[target];

    const result = schema.safeParse(value);

    if (!result.success) {
      return next(
        new ValidationError(
          "Validation failed",
          mapZodIssues(result.error.issues),
        ),
      );
    }
    // add the validated data to the request object
    req.validated ??= {};
    req.validated[target] = result.data;

    return next(); // to the next middleware/handler
  };

export default validate;
