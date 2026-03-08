import type { RequestHandler } from "express";

const requestIdHandler: RequestHandler = (req, res, next) => {
  const inbound = req.headers["x-request-id"];
  const requestId =
    typeof inbound === "string" && inbound.trim().length > 0
      ? inbound.trim()
      : crypto.randomUUID();

  res.locals["requestId"] = requestId;
  res.setHeader("X-Request-Id", requestId);
  return next();
};

export default requestIdHandler;
