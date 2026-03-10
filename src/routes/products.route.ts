import { Router } from "express";
import authenticate from "../middlewares/authenticate.middleware.js";
import authorize from "../middlewares/authorize.middleware.js";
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
    .get(getProducts)
    .all(authenticate, authorize("admin"))
    .post(postOneProduct);

productsRouter
    .route("/:id")
    .get(getOneProduct)
    .all(authenticate, authorize("admin"))
    .patch(patchOneProduct)
    .delete(deleteOneProduct);

export default productsRouter;
