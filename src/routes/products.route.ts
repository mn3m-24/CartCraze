import { Router } from "express";
import authenticate from "../middlewares/authenticate.middleware.js";
import authorize from "../middlewares/authorize.middleware.js";
import isObjectId from "../middlewares/isObjectId.ts";
import validate from "../middlewares/validate.middleware.js";
import { productSchema } from "../validation/products.schema.ts";
import { featuresSchema } from "../validation/features.schema.ts";
import {
    getProducts,
    getOneProduct,
    postOneProduct,
    patchOneProduct,
    deleteOneProduct,
} from "../controllers/products.controller.ts";

const productsRouter: Router = Router().use(authenticate);

productsRouter
    .route("/")
    .get(validate(featuresSchema, "query"), getProducts)
    .post(
        authorize("admin"),
        validate(productSchema, "body"),
        postOneProduct,
    );

productsRouter
    .route("/:id")
    .all(isObjectId())
    .get(getOneProduct)
    .patch(
        authorize("admin"),
        validate(productSchema.partial(), "body"),
        patchOneProduct,
    )
    .delete(authorize("admin"), deleteOneProduct);

export default productsRouter;
