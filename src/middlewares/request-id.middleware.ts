import type { RequestHandler } from "express";
import { randomUUID } from "node:crypto";

const requestId: RequestHandler = (req, res, next) => {
  const inbound = req.headers["x-request-id"];
  const id =
    typeof inbound === "string" && inbound.trim().length > 0
      ? inbound.trim()
      : randomUUID();

  req.requestId = id;
  res.setHeader("x-request-id", id);
  next();
};

export default requestId;
