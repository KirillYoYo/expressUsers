# NodeProject — Express + TypeScript + Prisma + MongoDB

- **Node.js + Express**
- **TypeScript**
- **Prisma ORM (MongoDB)**
- **MongoDB (Replica Set, 1 нода, Docker)**
- Документация: **Swagger UI** (`/docs`)

## Требования

- Node.js 18+
- npm
- Docker + Docker Compose

## Установка зависимостей

```bash
npm install
```

## Конфигурация окружения

В корне проекта есть пример файла окружения: .env

## Запуск MongoDB (Replica Set)

Mongo разворачивается через `docker-compose.yml` в виде одиночного реплика-сета `rs0`.

1. Поднять контейнер:

```bash
docker compose up -d
```

2. Инициализировать replica set (делается ОДИН раз после первого старта контейнера):

```bash
docker exec -it nodeproject-mongo mongosh
```

Внутри `mongosh` выполнить:

```js
rs.initiate({
  _id: "rs0",
  members: [
    { _id: 0, host: "localhost:27017" }
  ]
})
```

Проверить статус можно командой:

```js
rs.status()
```

В `members[0].stateStr` должно быть `PRIMARY`.

## Prisma

После настройки `DATABASE_URL` и запуска Mongo (с replica set):

```bash
npx prisma generate
```

## Скрипты npm

- Запуск dev-сервера (TS через ts-node-dev):

  ```bash
  npm run dev
  ```

- Сборка TypeScript:

  ```bash
  npm run build
  ```

- Запуск собранного кода:

  ```bash
  npm start
  ```

- Проверка типов (строгий TypeScript):

  ```bash
  npm run lint:types
  ```

- ESLint:

  ```bash
  npm run lint
  npm run lint:fix
  ```

- Prettier:

  ```bash
  npm run format
  ```

## Swagger (документация)

Swagger UI подключён на:

```text
http://localhost:3000/docs
```

### Как авторизоваться в Swagger

1. Через Swagger (`/docs`) выполнить `POST /auth/register` — создать пользователя.
2. Выполнить `POST /auth/login` — получить `accessToken`.
3. Нажать кнопку **Authorize** (замочек в правом верхнем углу).
4. Ввести токен
5. Нажать **Authorize** и закрыть диалог.

Теперь все защищённые запросы будут отправляться с этим токеном.

## Роли и создание ADMIN

По умолчанию при регистрации все пользователи создаются с ролью:

```ts
role: "USER"
```

Чтобы получить **админа**, нужно:

1. Зарегистрировать обычного пользователя.
2. Один раз изменить ему роль в БД.

### Способ 1

```bash
npm run make-admin -- user@example.com
```

## Запуск через Docker

### Локальный Docker (без Kubernetes)

Сборка образа API:

```bash
docker build -t nodeproject-api:latest .
```

Локальный запуск контейнера (Mongo должен быть запущен отдельно через docker-compose или k8s):

```bash
docker run --rm -p 3000:3000 \
  --env-file .env \
  nodeproject-api:latest
```

Приложение будет доступно на `http://localhost:3000`, Swagger — `http://localhost:3000/docs`.

Образ собирается по `Dockerfile` в корне проекта, в два этапа:

- Stage `builder` — установка всех зависимостей, `prisma generate`, `npm run build`;
- Stage `runtime` — только прод-зависимости, запуск `node dist/server.js`.

## Запуск в Kubernetes (локальный кластер: kind/minikube/microk8s)

Манифесты находятся в каталоге `k8s/`:

- `k8s/namespace.yaml` — namespace `nodeproject-dev`;
- `k8s/secret.yaml` — Secret с `DATABASE_URL`, `PORT`, `JWT_SECRET`;
- `k8s/mongo.yaml` — Deployment + Service для Mongo (standalone c auth, root/secret);
- `k8s/api.yaml` — Deployment + Service для API.

### Шаг 1. Сборка Docker-образа API

```bash
docker build -t nodeproject-api:latest .
```

Для kind:

```bash
kind load docker-image nodeproject-api:latest
```

Для minikube:

```bash
minikube image load nodeproject-api:latest
```

### Шаг 2. Применение манифестов

```bash
kubectl apply -f k8s/namespace.yaml
kubectl apply -f k8s/secret.yaml
kubectl apply -f k8s/mongo.yaml
kubectl apply -f k8s/api.yaml
```

Проверка:

```bash
kubectl get pods -n nodeproject-dev
kubectl get svc  -n nodeproject-dev
```

### Шаг 3. Доступ к API/Swagger из кластера

Через `port-forward`:

```bash
kubectl port-forward svc/nodeproject-api -n nodeproject-dev 3000:3000
```

После этого:

- API: `http://localhost:3000`
- Swagger: `http://localhost:3000/docs`

## Проверка кода

- Проверка типов:

  ```bash
  npm run lint:types
  ```

- ESLint:

  ```bash
  npm run lint
  npm run lint:fix
  ```

- Prettier:

  ```bash
  npm run format
  ```
