import type { Request, Response } from "express";
import { isDBHealthy } from "../config/db.js";
import { ServiceUnavailableError } from "../utils/app-error.js";

export default async function getHealth(_req: Request, res: Response) {
  const dbHealthy = await isDBHealthy();
  if (!dbHealthy) throw new ServiceUnavailableError("Database is unreachable");

  return res.ok({}, "Else7a yadobak🤏");
}
