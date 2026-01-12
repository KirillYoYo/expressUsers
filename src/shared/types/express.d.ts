import type { Role } from "@prisma/client";

// Расширяем тип Request, чтобы в middleware/контроллерах был типизированный текущий пользователь
declare module "express-serve-static-core" {
  interface Request {
    currentUser?: {
      id: string;
      role: Role;
      isActive: boolean;
    };
  }
}
