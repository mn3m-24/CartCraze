import type { RequestHandler } from "express";
import { z } from "zod";
import CartService from "../services/carts.service.ts";
import { ResponseBuilder } from "../utils/response.ts";
import { addItemSchema, updateItemQuantitySchema } from "../validation/carts.schema.ts";

const productIdSchema = z.object({ productId: z.string() });

export const getCart: RequestHandler = async (req, res) => {
    const cart = await CartService.get(req.user.sub);
    return ResponseBuilder.ok(res, cart);
};

export const clearCart: RequestHandler = async (req, res) => {
    await CartService.clear(req.user.sub);
    return ResponseBuilder.ok(res, { message: "Cart cleared" });
};

export const updateItemQuantity: RequestHandler = async (req, res) => {
    const { productId } = productIdSchema.parse(req.params);
    const { quantity } = updateItemQuantitySchema.parse(req.body);

    const cart = await CartService.updateQuantity(req.user.sub, productId, quantity);
    return ResponseBuilder.ok(res, cart);
};

export const addItem: RequestHandler = async (req, res) => {
    const body = addItemSchema.parse(req.body);
    const cart = await CartService.addItem(req.user.sub, body);
    return ResponseBuilder.ok(res, cart);
};

export const removeItem: RequestHandler = async (req, res) => {
    const { productId } = productIdSchema.parse(req.params);
    const result = await CartService.removeItem(req.user.sub, productId);
    return ResponseBuilder.ok(res, result);
};
