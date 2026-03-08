import express from "express";
import cookieParser from "cookie-parser";
import indexRouter from "./routes/index.route.ts";
import { pinoHttp } from "pino-http";
import logger from "./utils/logger.ts";
import rateLimiter from "./middlewares/rate-limiter.middleware.js";
import requestIdHandler from "./middlewares/request-id.middleware.ts";

const app: express.Express = express();

// middleware
app.use(requestIdHandler); // requestId injection
// app.use(rateLimiter) // rate limiting (commenting it for development)
app.use(pinoHttp({logger}))
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// routers
app.use("/api", indexRouter);

export default app;
