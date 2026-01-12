import express, { Application } from "express";
import cors from "cors";
import helmet from "helmet";
import { PrismaClient } from "@prisma/client";
import { authRouter } from "./modules/auth/auth.router";
import { userRouter } from "./modules/user/user.router";
import { setupSwagger } from "./swagger";

const datasourceUrl = process.env.DATABASE_URL;

if (!datasourceUrl) {
  throw new Error("DATABASE_URL is not set. Please configure it in your environment.");
}

// Создаём единый экземпляр PrismaClient для всего приложения
export const prisma = new PrismaClient();

export function createApp(): Application {
  const app = express();

  app.use(helmet());
  app.use(cors());
  app.use(express.json());

  app.get("/health", (_req, res) => {
    res.status(200).json({ status: "ok" });
  });

  setupSwagger(app);

  app.use("/auth", authRouter); // регистрация и логин
  app.use("/users", userRouter); // получение/список/блокировка пользователей

  return app;
}
