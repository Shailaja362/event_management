import { z } from 'zod';

export const registerSchema = z.object({
  name: z.string()
    .min(3, { message: "Username must be at least 3 characters long." })
    .max(20, { message: "Username cannot exceed 20 characters." })
    .regex(/^[a-zA-Z0-9_]+$/, { message: "Username can only contain letters, numbers, and underscores." }),
  email: z.string().email({ message: 'Invalid email address' }),
  password: z.string()
  .min(8, { message: 'Password must be at least 8 characters long' })
  .regex(/[A-Z]/, { message: 'Password must contain at least one uppercase letter' })
  .regex(/[a-z]/, { message: 'Password must contain at least one lowercase letter' })
  .regex(/[0-9]/, { message: 'Password must contain at least one number' })
  .regex(/[^A-Za-z0-9]/, { message: 'Password must contain at least one special character' }),
  role: z.enum(["user", "admin"]).default("user"),
});

export const authSchemaSignin = z.object({
  email: z.string().email({ message: 'Invalid email format' }),
  password: z.string().min(1, { message: 'Password is required' }),
});

export const refreshSchema = z.object({
  refreshToken: z.string().min(1, { message: 'Refresh token is required'})
});

 
export type RegisterSchema = z.infer<typeof registerSchema>;
export type AuthSchemaSignin = z.infer<typeof authSchemaSignin>;
export type RefreshSchema = z.infer<typeof refreshSchema>;
 