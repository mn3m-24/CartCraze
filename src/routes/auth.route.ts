import { Router } from "express";
import validate from "../middlewares/validate.middleware.js";
import { userSchema } from "../validation/users.schema.ts";
import {
    register,
    login,
    refresh,
    logout,
} from "../controllers/auth.controller.ts";

const authRouter: Router = Router();

authRouter.post("/register", validate(userSchema, "body"), register);
authRouter.post("/login", validate(userSchema, "body"), login);
authRouter.post("/refresh", refresh);
authRouter.post("/logout", logout);

export default authRouter;
