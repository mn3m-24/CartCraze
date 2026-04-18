import type { Request, Response, NextFunction } from "express";
import { ForbiddenError, UnauthorizedError } from "../utils/app-error.js";

export default (...allowableRoles: string[]) =>
  (req: Request, _res: Response, next: NextFunction) => {
    if (!req.user) throw new UnauthorizedError("User not authenticated");

    if (!allowableRoles.includes(req.user.role))
      throw new ForbiddenError("Insufficient permissions");
    return next();
  };
