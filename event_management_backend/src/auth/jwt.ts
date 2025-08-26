import jwt, { Secret, SignOptions, JwtPayload } from "jsonwebtoken";
import { env } from "../config/env";
import type { StringValue } from "ms";

const ACCESS_SECRET: Secret = env.JWT_ACCESS_SECRET!;
const REFRESH_SECRET: Secret = env.JWT_REFRESH_SECRET!;
const ACCESS_TTL   = env.ACCESS_TTL!;
const REFRESH_TTL  = env.REFRESH_TTL!;
 
export interface JWTPayload extends JwtPayload {
  userId: string;
  role: "user" | "admin";
}

export function signAccessToken(payload: JWTPayload): string {
  const options: SignOptions = { expiresIn: ACCESS_TTL as StringValue };
   return jwt.sign(payload, ACCESS_SECRET, options);
}

export function signRefreshToken(payload: JWTPayload): string {
  
  const options: SignOptions = { expiresIn: REFRESH_TTL  as StringValue };
  return jwt.sign(payload, REFRESH_SECRET, options);
}

export function verifyAccess(token: string): JWTPayload {
  return jwt.verify(token, ACCESS_SECRET) as JWTPayload;
}

export function verifyRefresh(token: string): JWTPayload {
  return jwt.verify(token, REFRESH_SECRET) as JWTPayload;
}
