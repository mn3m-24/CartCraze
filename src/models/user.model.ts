import { Schema, model } from "mongoose";
import type { IUser } from "../types/users.types.js";
import { Role } from "../validation/auth.schema.js";

const userSchema = new Schema<IUser>(
    {
        email: { type: String, required: true, unique: true },
        passwordHash: { type: String, required: true, select: false },
        role: {
            type: String,
            enum: [Role.CUSTOMER, Role.ADMIN],
            default: Role.CUSTOMER,
        },
    },
    { timestamps: true },
);

export default model<IUser>("User", userSchema);
