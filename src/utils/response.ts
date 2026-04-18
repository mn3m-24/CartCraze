import type { Response } from "express";
import HttpStatus from "../constants/http-status.js";

export interface ResponseMeta {
  requestId?: string;
  timestamp: string;
}

export interface PaginatedMeta extends ResponseMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
}

export interface SucessResponse<T = unknown> {
  sucess: boolean;
  data: T;
  meta: ResponseMeta;
}

export interface PaginatedResponse<T = unknown> {
  sucess: boolean;
  data: T[];
  meta: PaginatedMeta;
}

export class ResponseBuilder {
  static ok<T>(res: Response, data: T, meta?: Partial<ResponseMeta>): Response {
    const payload: SucessResponse = {
      sucess: true,
      data,
      meta: buildMeta(res, meta),
    };
    return res.status(HttpStatus.OK).json(payload);
  }

  static created<T>(
    res: Response,
    data: T,
    meta?: Partial<ResponseMeta>,
  ): Response {
    const payload: SucessResponse = {
      sucess: true,
      data,
      meta: buildMeta(res, meta),
    };
    return res.status(HttpStatus.CREATED).json(payload);
  }

  static noContent(res: Response): Response {
    return res.status(HttpStatus.NO_CONTENT).send();
  }

  static paginated<T>(
    res: Response,
    data: T[],
    pagination: Omit<
      PaginatedMeta,
      "requestId" | "timestamp" | "hasNextPage" | "hasPrevPage"
    >,
  ): Response {
    const { page, limit, total, totalPages } = pagination;

    const meta: PaginatedMeta = {
      ...buildMeta(res),
      page,
      limit,
      total,
      totalPages,
      hasNextPage: page < totalPages,
      hasPrevPage: page > 1,
    };

    const payload: PaginatedResponse<T> = {
      sucess: true,
      data,
      meta,
    };

    return res.status(HttpStatus.OK).json(payload);
  }
}

function buildMeta(
  res: Response,
  overrides: Partial<ResponseMeta> = {},
): ResponseMeta {
  return {
    requestId: res.locals["requestId"] ?? undefined,
    timestamp: new Date().toISOString(),
    ...overrides,
  };
}
