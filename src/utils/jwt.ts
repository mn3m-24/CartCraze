import env from "../config/env.js";
import type { AccessPayload, RefreshPayload } from "../types/auth.types.js";
import { SignJWT, jwtVerify } from "jose";
import {
  accessPayloadSchema,
  refreshPayloadSchema,
} from "../validation/auth.schema.js";
import { randomUUID } from "node:crypto";

// convert string secrets tot Uint8Array for jose
const accessSecret = new TextEncoder().encode(env.JWT_ACCESS_SECRET),
  refreshSecret = new TextEncoder().encode(env.JWT_REFRESH_SECRET);

export async function signAccessToken(payload: AccessPayload): Promise<string> {
  return await new SignJWT(payload)
    .setProtectedHeader({ alg: "HS512" })
    .setIssuedAt()
    .setExpirationTime(
      Math.floor(Date.now() / 1000) + env.JWT_ACCESS_EXPIRES_IN,
    )
    .sign(accessSecret);
}

export async function verifyAccessToken(token: string): Promise<AccessPayload> {
  const { payload } = await jwtVerify(token, accessSecret, {
    algorithms: ["HS512"],
  });
  return accessPayloadSchema.parse(payload);
}

export async function signRefreshToken(
  payload: RefreshPayload,
): Promise<string> {
  return await new SignJWT(payload)
    .setProtectedHeader({ alg: "HS512" })
    .setIssuedAt()
    .setExpirationTime(
      Math.floor(Date.now() / 1000) + env.JWT_REFRESH_EXPIRES_IN,
    )
    .sign(refreshSecret);
}

export async function verifyRefreshToken(
  token: string,
): Promise<RefreshPayload> {
  const { payload } = await jwtVerify(token, refreshSecret, {
    algorithms: ["HS512"],
  });
  return refreshPayloadSchema.parse(payload);
}

export function generateRefreshTokenPayload(
  userId: string,
  familyId: string,
): RefreshPayload {
  return {
    sub: userId,
    jti: randomUUID(),
    fam: familyId,
    iat: Math.floor(Date.now() / 1000),
  };
}
