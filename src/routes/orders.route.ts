import { Router } from "express";
import authenticate from "../middlewares/authenticate.middleware.js";
import authorize from "../middlewares/authorize.middleware.js";
import {
    cancelOrder,
    getAllOrders,
    getMyOrders,
    getOrder,
    postOrder,
    updateOrderStatus,
} from "../controllers/orders.controller.ts";

const ordersRouter: Router = Router().use(authenticate);

ordersRouter
    .route("/")
    .get(authorize("admin"), getAllOrders)
    .post(postOrder);

ordersRouter.get("/me", getMyOrders);

ordersRouter
    .route("/:id")
    .get(getOrder)
    .patch(cancelOrder);

ordersRouter.patch("/:id/status", authorize("admin"), updateOrderStatus);

export default ordersRouter;
