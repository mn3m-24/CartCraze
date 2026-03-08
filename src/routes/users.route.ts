import { Router } from "express";
import authenticate from "../middlewares/authenticate.middleware.js";
import authorize from "../middlewares/authorize.middleware.ts";
import isObjectId from "../middlewares/isObjectId.ts";
import validate from "../middlewares/validate.middleware.js";
import { userSchema } from "../validation/users.schema.ts";
import {
    getUsers,
    getUser,
    patchUser,
    deleteUser,
} from "../controllers/users.controller.ts";

const usersRouter: Router = Router().use(authenticate);

usersRouter.get("/", authorize("admin"), getUsers);

usersRouter
    .route("/me")
    .get(getUser)
    .patch(validate(userSchema.partial(), "body"), patchUser)
    .delete(deleteUser);

usersRouter
    .route("/:id")
    .all(isObjectId(), authorize("admin"))
    .get(getUser)
    .delete(deleteUser);

export default usersRouter;
