import { Router, type Request, type Response } from "express";
import { registerUser } from "../user/user.service";
import { login } from "./auth.service";

// Роутер для операций аутентификации/авторизации
export const authRouter = Router();

authRouter.post("/register", async (req: Request, res: Response) => {
  try {
    const { fullName, birthDate, email, password } = req.body;

    if (!fullName || !email || !password) {
      return res.status(400).json({ message: "fullName, email and password are required" });
    }

    const user = await registerUser({
      fullName,
      birthDate: birthDate ? new Date(birthDate) : undefined,
      email,
      password,
    });

    return res.status(201).json(user);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Registration failed";
    return res.status(400).json({ message });
  }
});

authRouter.post("/login", async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: "email and password are required" });
    }

    const result = await login({ email, password });

    return res.status(200).json(result);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Login failed";
    return res.status(400).json({ message });
  }
});
