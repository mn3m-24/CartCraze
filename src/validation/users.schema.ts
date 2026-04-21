import { z } from "zod";

export const userSchema = z.strictObject({
  email: z.email(),
  password: z
    .string()
    .min(8, "Password Can't be less than 8 chars")
    .max(32, "Password Can't be more than 32 chars"),
});

export type UserDTO = z.infer<typeof userSchema>;
