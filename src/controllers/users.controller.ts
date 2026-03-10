import type { RequestHandler } from "express";
import { z } from "zod";
import UserService from "../services/users.service.ts";
import { ResponseBuilder } from "../utils/response.ts";
import { userSchema } from "../validation/users.schema.ts";

const idParamSchema = z.object({ id: z.string() });

function getUserId(req: { path: string; params: { id?: string }; user: { sub: string } }): string {
    if (req.path === "/me") return req.user.sub;
    const { id } = idParamSchema.parse(req.params);
    return id;
}

export const getUsers: RequestHandler = async (_req, res) => {
    const users = await UserService.fetchUsers();
    return ResponseBuilder.ok(res, users);
};

export const getUser: RequestHandler = async (req, res) => {
    const userId = getUserId(req);
    const user = await UserService.fetchUserById(userId);
    return ResponseBuilder.ok(res, user);
};

export const patchUser: RequestHandler = async (req, res) => {
    const userId = getUserId(req);
    const body = userSchema.partial().parse(req.body);
    const user = await UserService.updateUserById(userId, body);
    return ResponseBuilder.ok(res, user);
};

export const deleteUser: RequestHandler = async (req, res) => {
    const userId = getUserId(req);
    await UserService.removeUserById(userId);
    return ResponseBuilder.ok(res, { message: "User deleted" });
};
