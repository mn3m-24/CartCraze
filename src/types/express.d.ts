import "express";
import { Role } from "../validation/auth.schema.js";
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
