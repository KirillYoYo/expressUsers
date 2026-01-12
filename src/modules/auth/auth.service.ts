import jwt from "jsonwebtoken";
import type { PublicUser, LoginInput } from "../user/user.service";
import { findUserByEmail, verifyPassword, getUserById } from "../user/user.service";

export interface AuthResult {
  accessToken: string;
  user: PublicUser;
}

function signToken(userId: string): string {
  const secret = process.env.JWT_SECRET;

  if (!secret) {
    throw new Error("JWT_SECRET is not set in environment");
  }

  return jwt.sign({ userId }, secret, {
    expiresIn: "1h", // срок жизни токена можно вынести в конфиг
  });
}

export async function login(input: LoginInput): Promise<AuthResult> {
  const user = await findUserByEmail(input.email);

  if (!user) {
    throw new Error("Invalid credentials");
  }

  const isValidPassword = await verifyPassword(input.password, user.password);

  if (!isValidPassword) {
    throw new Error("Invalid credentials");
  }

  if (!user.isActive) {
    throw new Error("User is blocked");
  }

  const token = signToken(user.id);

  const publicUser = await getUserById(user.id);

  if (!publicUser) {
    throw new Error("User not found after login");
  }

  return {
    accessToken: token,
    user: publicUser,
  };
}
