import { Router } from "express";
import authenticate from "../middlewares/authenticate.middleware.js";
import {
    getAllCategories,
    createCategory,
    getCategory,
    updateCategory,
    deleteCategory,
    getCategoryProducts,
} from "../controllers/categories.controller.js";
import authorize from "../middlewares/authorize.middleware.js";
import { Role } from "../validation/auth.schema.js";

const categoriesRouter: Router = Router();

categoriesRouter
    .route("/")
    .get(getAllCategories)
    .all(authenticate, authorize(Role.ADMIN))
    .post(createCategory);

categoriesRouter
    .route("/:id")
    .get(getCategory)
    .all(authenticate, authorize(Role.ADMIN))
    .put(updateCategory)
    .delete(deleteCategory);

categoriesRouter.get("/:id/products", getCategoryProducts);

export default categoriesRouter;
