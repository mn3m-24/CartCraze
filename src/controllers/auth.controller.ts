import env from "../config/env.js";
import type { RequestHandler } from "express";
import type { RefreshPayload } from "../types/auth.types.ts";
import { verifyRefreshToken } from "../utils/jwt.ts";
import { compareHash } from "../utils/hash.ts";
import UserService from "../services/users.service.ts";
import AuthService from "../services/auth.service.ts";
import { ResponseBuilder } from "../utils/response.ts";
import { UnauthorizedError } from "../utils/app-error.ts";
import { userSchema } from "../validation/users.schema.ts";

export const register: RequestHandler = async (req, res) => {
    const { email, password } = userSchema.parse(req.body);

    const user = await UserService.createUser(email, password);
    return ResponseBuilder.created(res, user);
};

export const login: RequestHandler = async (req, res) => {
    const { email, password } = userSchema.parse(req.body);

    const user = await UserService.fetchUserByEmail(email, true);

    if (!user) throw new UnauthorizedError("User Doesn't exist");
    if (!compareHash(password, user.passwordHash))
        throw new UnauthorizedError("Invalid password");

    const access = await AuthService.createAccessToken(
        user._id.toString(),
        user.role,
    );
    const refresh = await AuthService.createRefreshToken(user._id.toString());

    res.cookie("refreshToken", refresh, env.REFRESH_OPTIONS);
    return ResponseBuilder.ok(res, { access });
};

export const refresh: RequestHandler = async (req, res) => {
    const { refreshToken } = req.cookies;
    if (!refreshToken) throw new UnauthorizedError("Refresh token not provided");
    const payload: RefreshPayload = await verifyRefreshToken(refreshToken);

    // getting tokens that have the same familyId as the incoming token
    const tokenInFamily = await AuthService.getFamilyTokens(payload.fam);

    // matching the incoming token with any of the family tokens
    let matchedToken = null;
    for (const t of tokenInFamily) {
        if (!compareHash(refreshToken, t.tokenHash)) continue;
        matchedToken = t;
    }

    // no matching token, but incoming token has the same familyId,
    // then a rotated token reuse has been detected
    if (!matchedToken) {
        if (tokenInFamily.length > 0)
            await AuthService.revokeFamilyTokens(payload.fam);
        throw new UnauthorizedError("Refresh token reuse detected. All sessions revoked.");
    }
    // if token exists but already used & revoked, then reuse detection
    if (matchedToken.revoked) {
        await AuthService.revokeFamilyTokens(payload.fam);
        throw new UnauthorizedError("Refresh token revoked. Possible reuse detected. All sessions revoked.");
    }

    // create new refresh token & save it to the db
    const newRefresh = await AuthService.createRefreshToken(
        matchedToken.userId.toString(),
        matchedToken,
    );

    // create access token
    const user = await UserService.fetchUserById(
        matchedToken.userId.toString(),
    );
    if (!user) throw new UnauthorizedError("User with this token doesn't exist");
    const newAccess = await AuthService.createAccessToken(
        matchedToken.userId.toString(),
        user.role,
    );

    // send new refresh token in a cookie
    res.cookie("refreshToken", newRefresh, env.REFRESH_OPTIONS);
    return ResponseBuilder.ok(res, newAccess); // send new access token in res body
};

export const logout: RequestHandler = async (req, res) => {
    const { refreshToken } = req.cookies;
    if (!refreshToken) throw new UnauthorizedError("Refresh token not provided");
    const decoded = await verifyRefreshToken(refreshToken);
    await AuthService.revokeFamilyTokens(decoded.fam);

    res.clearCookie("refreshToken");
    return ResponseBuilder.noContent(res);
};
