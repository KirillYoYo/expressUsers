import type { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import { prisma } from "../../app";

interface JwtPayload {
  userId: string; // ID пользователя в БД
}

function extractToken(req: Request): string | null {
  const authHeader = req.headers.authorization;

  if (!authHeader) {
    return null;
  }

  const [scheme, token] = authHeader.split(" ");

  if (scheme !== "Bearer" || !token) {
    return null;
  }

  return token;
}

// Middleware для аутентификации: проверяем JWT и подгружаем пользователя из БД
export async function authenticate(req: Request, res: Response, next: NextFunction) {
  try {
    const token = extractToken(req);

    if (!token) {
      return res.status(401).json({ message: "Authorization header is missing or invalid" });
    }

    const secret = process.env.JWT_SECRET;

    if (!secret) {
      throw new Error("JWT_SECRET is not set in environment");
    }

    const decoded = jwt.verify(token, secret) as JwtPayload;

    const user = await prisma.user.findUnique({ where: { id: decoded.userId } });

    if (!user) {
      return res.status(401).json({ message: "User not found for provided token" });
    }

    if (!user.isActive) {
      return res.status(403).json({ message: "User is blocked" });
    }

    req.currentUser = {
      id: user.id,
      role: user.role,
      isActive: user.isActive,
    };

    return next();
  } catch (error) {
    // При любых проблемах с токеном возвращаем 401
    return res.status(401).json({ message: "Invalid or expired token" });
  }
}

// Middleware для проверки роли администратора
export function requireAdmin(req: Request, res: Response, next: NextFunction) {
  if (!req.currentUser) {
    return res.status(401).json({ message: "Unauthorized" });
  }

  if (req.currentUser.role !== "ADMIN") {
    return res.status(403).json({ message: "Admin role required" });
  }

  return next();
}

// Middleware, разрешающий доступ либо админу, либо самому пользователю по его ID
export function allowSelfOrAdmin(paramName: string) {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.currentUser) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    const targetId = req.params[paramName];

    if (!targetId) {
      return res.status(400).json({ message: `Missing path parameter: ${paramName}` });
    }

    // Разрешаем, если user админ или запрашивает сам себя
    if (req.currentUser.role === "ADMIN" || req.currentUser.id === targetId) {
      return next();
    }

    return res.status(403).json({ message: "Access denied" });
  };
}
