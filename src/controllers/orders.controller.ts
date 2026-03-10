import type { Request, Response } from "express";
import { z } from "zod";
import OrderService from "../services/orders.service.ts";
import { ResponseBuilder } from "../utils/response.ts";
import { orderSchema } from "../validation/orders.schema.ts";
import { featuresSchema } from "../validation/features.schema.ts";
import { Role } from "../validation/auth.schema.ts";

const idParamSchema = z.object({ id: z.string() });

export async function getOrder(req: Request, res: Response) {
    const { id } = idParamSchema.parse(req.params);
    const userId = req.user.role === Role.ADMIN ? null : req.user.sub;
    const order = await OrderService.getOrderById(id, userId);
    return ResponseBuilder.ok(res, order);
}

export async function getMyOrders(req: Request, res: Response) {
    const query = featuresSchema.parse(req.query);
    const myOrders = await OrderService.getOrdersByUser(req.user.sub, query);
    return ResponseBuilder.ok(res, myOrders);
}

export async function postOrder(req: Request, res: Response) {
    const { shippingAddress } = orderSchema.parse(req.body);
    const order = await OrderService.createOrder(req.user.sub, shippingAddress);
    return ResponseBuilder.created(res, order);
}

export async function cancelOrder(req: Request, res: Response) {
    const { id } = idParamSchema.parse(req.params);
    const userId = req.user.role === Role.ADMIN ? null : req.user.sub;
    const order = await OrderService.cancelOrder(id, userId);
    return ResponseBuilder.ok(res, order);
}

export async function getAllOrders(req: Request, res: Response) {
    const query = featuresSchema.parse(req.query);
    const orders = await OrderService.getAllOrders(query);
    return ResponseBuilder.ok(res, orders);
}

export async function updateOrderStatus(req: Request, res: Response) {
    const { id } = idParamSchema.parse(req.params);
    const { status } = z.object({ status: z.enum(["pending", "paid", "shipped", "delivered", "cancelled"]) }).parse(req.body);
    const order = await OrderService.updateOrderStatus(id, status);
    return ResponseBuilder.ok(res, order);
}
