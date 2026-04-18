import type { RequestHandler } from "express";
import { NotFoundError } from "../utils/app-error.js";

const notFoundHandler: RequestHandler = (_req, _res, next): void =>
  next(new NotFoundError("not found page"));

export default notFoundHandler;
