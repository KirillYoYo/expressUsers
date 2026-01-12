import bcrypt from "bcryptjs";
import { prisma } from "../../app";
import type { Role, User } from "@prisma/client";

const SALT_ROUNDS = 10;

export interface RegisterUserInput {
  fullName: string;
  birthDate?: Date;
  email: string;
  password: string;
}

export interface LoginInput {
  email: string;
  password: string;
}

export interface PublicUser {
  id: string;
  fullName: string;
  birthDate: Date | null;
  email: string;
  role: Role;
  isActive: boolean;
}

function toPublicUser(user: User): PublicUser {
  return {
    id: user.id,
    fullName: user.fullName,
    birthDate: user.birthDate ?? null,
    email: user.email,
    role: user.role,
    isActive: user.isActive,
  };
}

export async function registerUser(input: RegisterUserInput): Promise<PublicUser> {
  const existing = await prisma.user.findUnique({ where: { email: input.email } });

  if (existing) {
    throw new Error("User with this email already exists");
  }

  const passwordHash = await bcrypt.hash(input.password, SALT_ROUNDS);

  const user = await prisma.user.create({
    data: {
      fullName: input.fullName,
      birthDate: input.birthDate,
      email: input.email,
      password: passwordHash,
      role: "USER", // по умолчанию обычный пользователь
      isActive: true,
    },
  });

  return toPublicUser(user);
}

export async function findUserByEmail(email: string): Promise<User | null> {
  return prisma.user.findUnique({ where: { email } });
}

export async function getUserById(id: string): Promise<PublicUser | null> {
  const user = await prisma.user.findUnique({ where: { id } });

  if (!user) {
    return null;
  }

  return toPublicUser(user);
}

export async function getAllUsers(): Promise<PublicUser[]> {
  const users = await prisma.user.findMany({ orderBy: { fullName: "asc" } });
  return users.map(toPublicUser);
}

export async function setUserActiveStatus(id: string, isActive: boolean): Promise<PublicUser | null> {
  const user = await prisma.user.update({
    where: { id },
    data: { isActive },
  });

  return toPublicUser(user);
}

export async function verifyPassword(plain: string, hash: string): Promise<boolean> {
  return bcrypt.compare(plain, hash);
}
