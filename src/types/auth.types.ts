import type { JWTPayload } from "jose";
import { Role } from "../validation/auth.schema.ts";

export interface AccessPayload extends JWTPayload {
    sub: string;
    role: Role;
}

export interface RefreshPayload extends JWTPayload {
    fam: string;
}
