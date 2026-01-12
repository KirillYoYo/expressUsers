import { Router, type Request, type Response } from "express";
import { authenticate, requireAdmin, allowSelfOrAdmin } from "../../shared/middleware/auth.middleware";
import { getUserById, getAllUsers, setUserActiveStatus } from "./user.service";

export const userRouter = Router();

userRouter.get(
  "/:id",
  authenticate, // сначала убеждаемся, что есть авторизованный пользователь
  allowSelfOrAdmin("id"), // затем проверяем, что он либо админ, либо запрашивает свои данные
  async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const userId = Array.isArray(id) ? id[0] : id; // защищаемся от потенциального string[] в типах

      const user = await getUserById(userId);

      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }

      return res.status(200).json(user);
    } catch (error) {
      return res.status(500).json({ message: "Failed to get user" });
    }
  },
);

userRouter.get(
  "/",
  authenticate,
  requireAdmin,
  async (_req: Request, res: Response) => {
    try {
      const users = await getAllUsers();
      return res.status(200).json(users);
    } catch (error) {
      return res.status(500).json({ message: "Failed to get users" });
    }
  },
);

userRouter.post(
  "/:id/block",
  authenticate,
  allowSelfOrAdmin("id"),
  async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const userId = Array.isArray(id) ? id[0] : id; // защищаемся от потенциального string[] в типах

      const updated = await setUserActiveStatus(userId, false);

      if (!updated) {
        return res.status(404).json({ message: "User not found" });
      }

      return res.status(200).json(updated);
    } catch (error) {
      return res.status(500).json({ message: "Failed to block user" });
    }
  },
);
