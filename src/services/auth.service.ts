import env from "../config/env.js";
import { randomUUID } from "node:crypto";
import RefreshToken from "../models/refreshToken.model.ts";
import type { IRfreshToken } from "../types/refreshTokens.types.ts";
import type { UserRole } from "../types/auth.types.ts";
import { Types } from "mongoose";
import {
    generateRefreshTokenPayload,
    signAccessToken,
    signRefreshToken,
} from "../utils/jwt.utils.ts";
import { hashInput } from "../utils/hash.utils.ts";

export default class AuthService {
    static async createAccessToken(sub: string, role: UserRole) {
        return await signAccessToken({ sub, role });
    }

    static async createRefreshToken(
        userId: string,
        toBeReplaced: IRfreshToken | null = null,
    ) {
        const familyId = randomUUID();
        const payload = generateRefreshTokenPayload(userId, familyId);
        const token = await signRefreshToken(payload);
        const tokenHash = hashInput(token);

        const dbToken = await RefreshToken.create({
            tokenHash,
            userId: new Types.ObjectId(userId),
            jti: payload.jti,
            familyId,
            expiresAt: Date.now() + env.JWT_REFRESH_EXPIRES_IN * 1000,
        });

        // revoke token and add the replacedBy field (if the toBeReplaced field exists)
        if (toBeReplaced) {
            toBeReplaced.replacedBy = dbToken._id;
            toBeReplaced.revoked = true;
            await toBeReplaced.save();
        }

        return token;
    }

    static async revokeFamilyTokens(familyId: string) {
        await RefreshToken.updateMany({ familyId }, { revoked: true });
    }

    static async getFamilyTokens(familyId: string) {
        return RefreshToken.find({ familyId }).sort({ createdAt: -1 });
    }
}
