import type { Request, ResponseToolkit } from "@hapi/hapi";
import db from "../db";
import { users, refreshTokens, events , registrations} from "../drizzle";
import { eq  } from "drizzle-orm";
import bcrypt from "bcrypt";
import { registerSchema, authSchemaSignin, refreshSchema } from "../schemas/auth.schema";
import { signAccessToken, signRefreshToken, verifyRefresh } from "../auth/jwt";
import Boom from "@hapi/boom";
 


// ------------------- REGISTER -------------------
export const registerHandler = async (req: Request, h: ResponseToolkit) => {
  try {
    const parsed = registerSchema.safeParse(req.payload ?? {});
    if (!parsed.success)
      return h.response({ errors: parsed.error.flatten().fieldErrors }).code(400);

    const { name, email, password, role } = parsed.data;

    // Check if email already exists
    const existing = await db.query.users.findFirst({ where: eq(users.email, email) });
    if (existing) return h.response({ message: "Email already registered" }).code(409);

    // Hash password
    const hashed = await bcrypt.hash(password, 10);

    // Insert user
    const [user] = await db.insert(users).values({
      name,
      email,
      password: hashed,
      role,
    }).returning();

    return h.response({
      message: "User registered successfully",
      user: { id: user.id, name: user.name, email: user.email, role: user.role },
    }).code(201);
  } catch (err: any) {
    return h.response({ error: err.message }).code(400);
  }
};

// ------------------- LOGIN -------------------
export const loginHandler = async (req: Request, h: ResponseToolkit) => {
  try {
    const parsed = authSchemaSignin.safeParse(req.payload ?? {});
    if (!parsed.success)
      return h.response({ errors: parsed.error.flatten().fieldErrors }).code(400);

    const { email, password } = parsed.data;

    // Find user
    const user = await db.query.users.findFirst({ where: eq(users.email, email) });
    if (!user) return h.response({ message: "Invalid credentials" }).code(401);

    // Compare password
    const ok = await bcrypt.compare(password, user.password);
    if (!ok) return h.response({ message: "Invalid credentials" }).code(401);

    // Prepare JWT payload
    const payload = { userId: String(user.id), role: user.role as "user" | "admin" };

    // Generate tokens
    const access = signAccessToken(payload);
    const refresh = signRefreshToken(payload);

    // Insert refresh token into DB
    await db.insert(refreshTokens).values({
      userId: user.id,
      token: refresh,
      createdAt: new Date(), // Use Drizzle camelCase
    });

    return h.response({
      access,
      refresh,
      user: { id: user.id, name: user.name, role: user.role },
    }).code(200);
  } catch (err: any) {
    return h.response({ error: err.message }).code(400);
  }
};

// ------------------- REFRESH -------------------
export const refreshHandler = async (req: Request, h: ResponseToolkit) => {
  try {
    const parsed = refreshSchema.safeParse(req.payload ?? {});
    if (!parsed.success)
      return h.response({ errors: parsed.error.flatten().fieldErrors }).code(400);

    const { refreshToken } = parsed.data;

    // Check DB
    const tokenRow = await db.select().from(refreshTokens).where(eq(refreshTokens.token, refreshToken));
    if (!tokenRow.length) throw Boom.unauthorized("Refresh token not found or revoked");

    // Verify token
    const userPayload = verifyRefresh(refreshToken);
    if (!userPayload) throw Boom.unauthorized("Invalid or expired refresh token");

    // Strip exp/iat
    const { iat, exp, ...payload } = userPayload;

    // Sign new tokens
    const newAccessToken = signAccessToken(payload);
    const newRefreshToken = signRefreshToken(payload);

    // Rotate refresh token in DB
    await db.update(refreshTokens)
      .set({ token: newRefreshToken })
      .where(eq(refreshTokens.id, tokenRow[0].id));

    return h.response({ accessToken: newAccessToken, refreshToken: newRefreshToken }).code(200);

  } catch (err) {
    if (Boom.isBoom(err)) return h.response({ error: err.message }).code(err.output.statusCode);
    return h.response({ error: "Invalid refresh token" }).code(401);
  }
};

export const getAllUser = async (req: Request, h: ResponseToolkit) => {
    const allUsers = await db.select().from(users);
    return h.response(allUsers).code(200);
};


