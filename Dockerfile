# ---------- Stage 1: build ----------
FROM node:20-alpine AS builder

# Рабочая директория внутри контейнера
WORKDIR /app

# Копируем package.json и package-lock.json (если есть) отдельно — для кеширования зависимостей
COPY package*.json ./

# Устанавливаем зависимости (включая dev-зависимости для сборки TypeScript и Prisma)
RUN npm install

# Копируем остальной код проекта
COPY . .

# Генерируем Prisma Client (на основе prisma/schema.prisma и DATABASE_URL, если нужно для типов)
RUN npx prisma generate

# Собираем TypeScript в dist/
RUN npm run build

# ---------- Stage 2: runtime ----------
FROM node:20-alpine AS runtime

WORKDIR /app

# Устанавливаем только прод-зависимости
COPY package*.json ./
RUN npm install --only=production

# Копируем сгенерированный билд и Prisma client
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/node_modules/.prisma ./node_modules/.prisma
COPY --from=builder /app/prisma ./prisma

# Порт, который слушает наше приложение внутри контейнера
EXPOSE 3000

# По умолчанию используем те же команды, что и локально: node dist/server.js
CMD ["node", "dist/server.js"]
