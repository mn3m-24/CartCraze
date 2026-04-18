import { Router } from "express";
import {
    getCart,
    clearCart,
    addItem,
    removeItem,
    updateItemQuantity,
} from "../controllers/carts.controller.js";
import authenticate from "../middlewares/authenticate.middleware.js";

const cartsRouter: Router = Router().use(authenticate);

cartsRouter.route("/").get(getCart).delete(clearCart);
cartsRouter.post("/items", addItem);
cartsRouter
    .route("/items/:productId")
    .patch(updateItemQuantity)
    .delete(removeItem);

export default cartsRouter;
