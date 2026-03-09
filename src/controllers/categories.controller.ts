import { z } from "zod";
import categoriesService from "../services/categories.service.ts";
import type { Request, Response } from "express";
import { ResponseBuilder } from "../utils/response.ts";
import { categoryBodySchema } from "../validation/categories.schema.ts";
import { featuresSchema } from "../validation/features.schema.ts";

const idParamSchema = z.object({ id: z.string() });

export async function getAllCategories(req: Request, res: Response) {
    const query = featuresSchema.parse(req.query);
    const categories = await categoriesService.getAll(query);
    return ResponseBuilder.ok(res, categories);
}

export async function createCategory(req: Request, res: Response) {
    const body = categoryBodySchema.parse(req.body);
    const category = await categoriesService.create(body);
    return ResponseBuilder.created(res, category);
}

export async function getCategory(req: Request, res: Response) {
    const { id } = idParamSchema.parse(req.params);
    const category = await categoriesService.getOne(id);
    return ResponseBuilder.ok(res, category);
}

export async function updateCategory(req: Request, res: Response) {
    const { id } = idParamSchema.parse(req.params);
    const body = categoryBodySchema.partial().parse(req.body) as { name?: string; description?: string };
    const category = await categoriesService.update(id, body);
    return ResponseBuilder.ok(res, category);
}

export async function deleteCategory(req: Request, res: Response) {
    const { id } = idParamSchema.parse(req.params);
    await categoriesService.delete(id);
    return ResponseBuilder.ok(res, { message: "Category deleted" });
}

export async function getCategoryProducts(req: Request, res: Response) {
    const { id } = idParamSchema.parse(req.params);
    const products = await categoriesService.getProductsByCategory(id);
    return ResponseBuilder.ok(res, products);
}
