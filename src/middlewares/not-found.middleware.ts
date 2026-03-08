import type { RequestHandler } from "express";
import { NotFoundError } from "../utils/app-error.ts";

const notFoundHandler: RequestHandler = (_req, _res, next): void =>
  next(new NotFoundError("not found page"));

export default notFoundHandler;
