import "express";
import { Role } from "../validation/auth.schema.js";
declare global {
  namespace Express {
    interface Request {
      requestId: string; // set by requestId middleware
      // set by authentication middleware
      user: {
        sub: string;
        role: Role;
      };
    }
    interface Response {
      ok<T>(data: { [key: string]: T }, message?: string, meta?: unknown): Response;
      created<T>(data: T, message?: string): Response;
      noContent(): Response;
      paginated<T>(
        data: T[],
        page: number,
        limit: number,
        total: number,
        message?: string,
      ): Response;
    }
  }
}
