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

const productsRouter: Router = Router();

productsRouter
    .route("/")
    .get(validate(featuresSchema, "query"), getProducts)
    .all(authenticate, authorize("admin"))
    .post(
        validate(productSchema, "body"),
        postOneProduct,
    );

productsRouter
    .route("/:id")
    .all(isObjectId())
    .get(getOneProduct)
    .all(authenticate, authorize("admin"))
    .patch(
        validate(productSchema.partial(), "body"),
        patchOneProduct,
    )
    .delete(deleteOneProduct);

export default productsRouter;
