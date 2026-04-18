import { Router } from "express";
import authenticate from "../middlewares/authenticate.middleware.js";
import authorize from "../middlewares/authorize.middleware.js";
import {
    getUsers,
    getUser,
    patchUser,
    deleteUser,
} from "../controllers/users.controller.js";
import { Role } from "../validation/auth.schema.js";

const usersRouter: Router = Router().use(authenticate);

usersRouter.get("/", authorize(Role.ADMIN), getUsers);

usersRouter
    .route("/me")
    .get(getUser)
    .patch(patchUser)
    .delete(deleteUser);

usersRouter
    .route("/:id")
    .all(authorize(Role.ADMIN))
    .get(getUser)
    .delete(deleteUser);

export default usersRouter;
