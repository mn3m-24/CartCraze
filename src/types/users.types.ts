import { Types, Document } from "mongoose";
import { Role } from "../validation/auth.schema.ts";

export interface IUser extends Document {
    _id: Types.ObjectId;
    email: string;
    passwordHash: string;
    role: Role;
    createdAt: Date;
    updatedAt: Date;
}
