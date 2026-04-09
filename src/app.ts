import express from "express";
import cookieParser from "cookie-parser";
import { pinoHttp } from "pino-http";
import logger from "./utils/logger.ts";
import indexRouter from "./routes/index.route.ts";
import requestIdHandler from "./middlewares/request-id.middleware.ts";
import notFoundHandler from "./middlewares/not-found.middleware.ts";
import globalErrorHandler from "./middlewares/global-error.middleware.ts";
import env from "./config/env.ts";

const app: express.Express = express();

// middleware
app.use(requestIdHandler); // requestId injection
// app.use(rateLimiter) // rate limiting (commenting it for development)
app.use(pinoHttp({ logger }));
app.use(express.json({ limit: env.BODY_LIMIT }));
app.use(express.urlencoded({ limit: env.BODY_LIMIT, extended: true }));
app.use(cookieParser());

// routers
app.use("/api", indexRouter);

app.use(notFoundHandler);
app.use(globalErrorHandler);

export default app;
