import { Router } from "express";
import validate from "../middlewares/validate.middleware.js";
import {
    addItemSchema,
    updateItemQuantitySchema,
} from "../validation/carts.schema.ts";
import {
    getCart,
    clearCart,
    addItem,
    removeItem,
    updateItemQuantity,
} from "../controllers/carts.controller.ts";
import authenticate from "../middlewares/authenticate.middleware.js";
import isObjectId from "../middlewares/isObjectId.ts";

const cartsRouter: Router = Router().use(authenticate);

cartsRouter.route("/").get(getCart).delete(clearCart);
cartsRouter.post("/items", validate(addItemSchema, "body"), addItem);
cartsRouter
    .route("/items/:productId")
    .all(isObjectId("productId"))
    .patch(validate(updateItemQuantitySchema, "body"), updateItemQuantity)
    .delete(removeItem);

export default cartsRouter;
