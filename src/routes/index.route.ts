import { Router } from "express";
import authRouter from "./auth.route.ts";
import productsRouter from "./products.route.ts";
import usersRouter from "./users.route.ts";
import cartsRouter from "./carts.route.ts";
import categoriesRouter from "./categories.route.ts";
import ordersRouter from "./orders.route.ts";
import getHealth from "../controllers/health.controller.ts";

const indexRouter: Router = Router();

indexRouter.get("/health", getHealth);
indexRouter.use("/auth", authRouter);
indexRouter.use("/users", usersRouter);
indexRouter.use("/products", productsRouter);
indexRouter.use("/carts", cartsRouter);
indexRouter.use("/categories", categoriesRouter);
indexRouter.use("/orders", ordersRouter);

export default indexRouter;
