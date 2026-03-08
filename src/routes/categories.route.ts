import { Router } from "express";
import authenticate from "../middlewares/authenticate.middleware.js";
import {
    getAllCategories,
    createCategory,
    getCategory,
    updateCategory,
    deleteCategory,
    getCategoryProducts,
} from "../controllers/categories.controller.ts";
import validate from "../middlewares/validate.middleware.js";
import authorize from "../middlewares/authorize.middleware.js";
import isObjectId from "../middlewares/isObjectId.ts";
import { categoryBodySchema } from "../validation/categories.schema.ts";

const categoriesRouter: Router = Router().use(authenticate);

categoriesRouter
    .route("/")
    .get(getAllCategories)
    .post(
        authorize("admin"),
        validate(categoryBodySchema, "body"),
        createCategory,
    );

categoriesRouter
    .route("/:id")
    .all(isObjectId())
    .get(getCategory)
    .all(authorize("admin"))
    .put(validate(categoryBodySchema.partial(), "body"), updateCategory)
    .delete(deleteCategory);

categoriesRouter.get("/:id/products", isObjectId(), getCategoryProducts);

export default categoriesRouter;
