import type { Request, Response, NextFunction } from "express";
import { verifyAccessToken } from "../utils/jwt.ts";
import { UnauthorizedError } from "../utils/app-error.ts";

export default async (req: Request, _res: Response, next: NextFunction) => {
  const authHeader = req.headers["authorization"];
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    throw new UnauthorizedError("Invalid token provided");
  }
  const token = authHeader.slice(7);
  const decoded = await verifyAccessToken(token);
  req.user = decoded;
  next();
};
