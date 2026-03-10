import "express";
import { Role } from "../validation/auth.schema.ts";
declare global {
    namespace Express {
        export interface Request {
            user: {
                sub: string;
                role: Role;
            };
        }
    }
}
