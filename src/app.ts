import express from "express";
import cookieParser from "cookie-parser";
import { pinoHttp } from "pino-http";
import helmet from "helmet";
import cors from "cors";
import env from "./config/env.js";
import logger from "./utils/logger.js";
import indexRouter from "./routes/index.route.js";
import requestId from "./middlewares/request-id.middleware.js";
import notFoundHandler from "./middlewares/not-found.middleware.js";
import globalErrorHandler from "./middlewares/global-error.middleware.js";

const app: express.Express = express();
// helmet security headers, cors response headers
app.use(helmet());
app.use(cors());
// middleware
app.use(requestId); // requestId injection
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
