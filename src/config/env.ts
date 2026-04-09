import "dotenv/config";
import { z } from "zod";

const envSchema = z
  .object({
    NODE_ENV: z
      .enum(["development", "test", "production"])
      .default("development"),
    PORT: z.coerce.number().int().min(1).max(65535).default(3000),

    DATABASE_URL: z.url(),

    JWT_ACCESS_SECRET: z.string().min(32),
    JWT_ACCESS_EXPIRES_IN: z.coerce.number().int().default(900), // 15m in seconds

    JWT_REFRESH_SECRET: z.string().min(32),
    JWT_REFRESH_EXPIRES_IN: z.coerce.number().int().default(604800), // 7d in seconds

    CORS_ORIGIN: z.url().default("http://localhost:3000"),
    RATE_LIMIT_USER_RPS: z.coerce.number().int().default(100), // number of requests per window
    RATE_LIMIT_USER_WINDOW: z.coerce.number().int().default(900), // time window in seconds

    BODY_LIMIT: z.string().default("100kb"),
    LOG_LEVEL: z
      .enum(["fatal", "error", "warn", "info", "debug", "trace"])
      .default("info"),
  })
  .transform((options) => ({
    ...options,
    REFRESH_OPTIONS: {
      httpOnly: true,
      sameSite: "strict" as const,
      path: "/api/auth/",
      maxAge: options.JWT_REFRESH_EXPIRES_IN * 1000,
    },
  }));

const parsed = envSchema.safeParse(process.env);

if (parsed.error) {
  console.error("❌ Invalid environment variables:");
  console.error(z.treeifyError(parsed.error).errors);
  process.exit(1);
}

type Env = z.infer<typeof envSchema>;
const env: Env = parsed.data;

export default env;
