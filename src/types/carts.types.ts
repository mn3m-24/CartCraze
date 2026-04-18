import { Types, Document } from "mongoose";
import type { IProduct } from "./products.types.js";
import type { IUser } from "./users.types.js";

export interface ICartItem {
    productId: Types.ObjectId | IProduct;
    quantity: number;
}

export type ICart = {
    _id?: Types.ObjectId;
    userId: Types.ObjectId | IUser;
    items: ICartItem[];
    createAt?: Date;
    updatedAt?: Date;
} & Document;
