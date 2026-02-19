# Система учета ремонта инструментов

Небольшая система для мастерской: заказы, склад, клиенты, статистика. Backend на NestJS + Prisma + PostgreSQL, фронт на Next.js.

## Запуск (Docker)
```bash
docker compose up -d --build
```

## Первичная настройка БД
```bash
docker compose exec backend npx prisma db push --accept-data-loss
docker compose exec backend npm run seed
```

## Переменные окружения
См. `backend/.env.example` и `frontend/.env.example`.

## URL
- Frontend: `http://localhost:3000`
- Backend: `http://localhost:4000`

## Команды
- `docker compose logs -f backend`
- `docker compose logs -f frontend`
