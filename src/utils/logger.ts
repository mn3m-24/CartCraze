import pino from "pino";
import env from "../config/env.js";

const devTransport: pino.TransportSingleOptions = {
  target: "pino-pretty",
  options: {
    colorize: true,
    translateTime: "SYS:standard",
    ignore: "pid,hostname",
  },
};

const loggerOptions: pino.LoggerOptions = {
  level: env.LOG_LEVEL,
  formatters: {},
  timestamp: pino.stdTimeFunctions.isoTime,
  ...(env.NODE_ENV === "development" && { transport: devTransport }),
};

export default pino(loggerOptions);
