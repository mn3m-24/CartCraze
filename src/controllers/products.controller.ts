import type { RequestHandler } from "express";
import { z } from "zod";
import ProductService from "../services/products.service.ts";
import { ResponseBuilder } from "../utils/response.ts";
import { productSchema } from "../validation/products.schema.ts";
import { featuresSchema } from "../validation/features.schema.ts";

const idParamSchema = z.object({ id: z.string() });

export const getProducts: RequestHandler = async (req, res) => {
    const query = featuresSchema.parse(req.query);
    const products = await ProductService.fetchProducts(query);
    return ResponseBuilder.ok(res, products);
};

export const getOneProduct: RequestHandler = async (req, res) => {
    const { id } = idParamSchema.parse(req.params);
    const product = await ProductService.fetchProduct(id);
    return ResponseBuilder.ok(res, product);
};

export const postOneProduct: RequestHandler = async (req, res) => {
    const { name, price, category } = productSchema.parse(req.body);
    const product = await ProductService.createProduct(name, price, category);
    return ResponseBuilder.created(res, product);
};

export const patchOneProduct: RequestHandler = async (req, res) => {
    const { id } = idParamSchema.parse(req.params);
    const data = productSchema.partial().parse(req.body);
    const product = await ProductService.updateProduct(id, data);
    return ResponseBuilder.ok(res, product);
};

export const deleteOneProduct: RequestHandler = async (req, res) => {
    const { id } = idParamSchema.parse(req.params);
    const result = await ProductService.removeProduct(id);
    return ResponseBuilder.ok(res, result);
};
