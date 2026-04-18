import { Router } from "express";
import authRouter from "./auth.route.js";
import productsRouter from "./products.route.js";
import usersRouter from "./users.route.js";
import cartsRouter from "./carts.route.js";
import categoriesRouter from "./categories.route.js";
import ordersRouter from "./orders.route.js";
import getHealth from "../controllers/health.controller.js";

const indexRouter: Router = Router();

indexRouter.get("/health", getHealth);
indexRouter.use("/auth", authRouter);
indexRouter.use("/users", usersRouter);
indexRouter.use("/products", productsRouter);
indexRouter.use("/carts", cartsRouter);
indexRouter.use("/categories", categoriesRouter);
indexRouter.use("/orders", ordersRouter);

export default indexRouter;
