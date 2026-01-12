import swaggerJsdoc from "swagger-jsdoc";
import swaggerUi from "swagger-ui-express";
import type { Express } from "express";

const swaggerDefinition = {
  openapi: "3.0.0",
  info: {
    title: "NodeProject API",
    version: "1.0.0",
    description: "API для управления пользователями: регистрация, авторизация, роли и блокировка",
  },
  components: {
    securitySchemes: {
      bearerAuth: {
        type: "http",
        scheme: "bearer",
        bearerFormat: "JWT",
      },
    },
    schemas: {
      RegisterRequest: {
        type: "object",
        required: ["fullName", "email", "password"],
        properties: {
          fullName: { type: "string", example: "Иванов Иван Иванович" },
          birthDate: { type: "string", format: "date", example: "1990-01-01" },
          email: { type: "string", format: "email", example: "user@example.com" },
          password: { type: "string", format: "password", example: "StrongP@ssw0rd" },
        },
      },
      LoginRequest: {
        type: "object",
        required: ["email", "password"],
        properties: {
          email: { type: "string", format: "email" },
          password: { type: "string", format: "password" },
        },
      },
      PublicUser: {
        type: "object",
        properties: {
          id: { type: "string" },
          fullName: { type: "string" },
          birthDate: { type: ["string", "null"], format: "date-time" },
          email: { type: "string", format: "email" },
          role: { type: "string", enum: ["ADMIN", "USER"] },
          isActive: { type: "boolean" },
        },
      },
    },
  },
  security: [{ bearerAuth: [] }],
  paths: {
    "/auth/register": {
      post: {
        tags: ["Auth"],
        summary: "Регистрация пользователя",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/RegisterRequest" },
            },
          },
        },
        responses: {
          201: {
            description: "Пользователь успешно создан",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/PublicUser" },
              },
            },
          },
          400: { description: "Ошибка валидации или пользователь уже существует" },
        },
      },
    },
    "/auth/login": {
      post: {
        tags: ["Auth"],
        summary: "Авторизация пользователя",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/LoginRequest" },
            },
          },
        },
        responses: {
          200: {
            description: "Успешный логин",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    accessToken: { type: "string" },
                    user: { $ref: "#/components/schemas/PublicUser" },
                  },
                },
              },
            },
          },
          400: { description: "Неверные креды или пользователь заблокирован" },
        },
      },
    },
    "/users/{id}": {
      get: {
        tags: ["Users"],
        summary: "Получение пользователя по ID (админ или сам пользователь)",
        parameters: [
          {
            name: "id",
            in: "path",
            required: true,
            schema: { type: "string" },
          },
        ],
        responses: {
          200: {
            description: "Данные пользователя",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/PublicUser" },
              },
            },
          },
          401: { description: "Нет токена или пользователь не найден" },
          403: { description: "Нет прав доступа" },
          404: { description: "Пользователь не найден" },
        },
      },
    },
    "/users": {
      get: {
        tags: ["Users"],
        summary: "Получение списка пользователей (только админ)",
        responses: {
          200: {
            description: "Список пользователей",
            content: {
              "application/json": {
                schema: {
                  type: "array",
                  items: { $ref: "#/components/schemas/PublicUser" },
                },
              },
            },
          },
          401: { description: "Нет токена" },
          403: { description: "Недостаточно прав" },
        },
      },
    },
    "/users/{id}/block": {
      post: {
        tags: ["Users"],
        summary: "Блокировка пользователя (админ или сам пользователь)",
        parameters: [
          {
            name: "id",
            in: "path",
            required: true,
            schema: { type: "string" },
          },
        ],
        responses: {
          200: {
            description: "Пользователь заблокирован",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/PublicUser" },
              },
            },
          },
          401: { description: "Нет токена" },
          403: { description: "Нет прав" },
          404: { description: "Пользователь не найден" },
        },
      },
    },
  },
} as const;

const options = {
  swaggerDefinition,
  apis: [], // Мы описываем схему вручную в swaggerDefinition, поэтому здесь пусто
};

const swaggerSpec = swaggerJsdoc(options);

export function setupSwagger(app: Express): void {
  app.use("/docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));
}
