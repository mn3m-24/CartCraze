import { z } from "zod";

export enum Role {
  ADMIN = "admin",
  CUSTOMER = "customer",
}

export const accessPayloadSchema = z.looseObject({
  sub: z.string(),
  role: z.enum(Role),
});

export const refreshPayloadSchema = z.looseObject({
  sub: z.string(),
  jti: z.string(),
  fam: z.string(),
  iat: z.number(),
});

export const getJWTSchema = (key: string) => z.object({ [key]: z.jwt() });
