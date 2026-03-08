import { Router } from "express";
import authenticate from "../middlewares/authenticate.middleware.js";
import authorize from "../middlewares/authorize.middleware.js";
import isObjectId from "../middlewares/isObjectId.ts";
import validate from "../middlewares/validate.middleware.js";
import {
    cancelOrder,
    getAllOrders,
    getMyOrders,
    getOrder,
    postOrder,
    updateOrderStatus,
} from "../controllers/orders.controller.ts";
import {
    orderSchema,
    orderUpdateStatusSchema,
} from "../validation/orders.schema.ts";

const ordersRouter: Router = Router().use(authenticate);

ordersRouter
    .route("/")
    .get(authorize("admin"), getAllOrders)
    .post(validate(orderSchema, "body"), postOrder);

ordersRouter.get("/me", getMyOrders);

ordersRouter
    .route("/:id")
    .all(isObjectId(), authorize("admin"))
    .get(getOrder)
    .patch(cancelOrder);

ordersRouter.patch(
    "/:id/status",
    isObjectId(),
    authorize("admin"),
    validate(orderUpdateStatusSchema, "body"),
    updateOrderStatus,
);

export default ordersRouter;
