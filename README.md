# 🟣 RENDER - Мессенджер нового поколения

Современный веб-мессенджер с фиолетово-черной стилистикой, реальным временем и полным функционалом.

## 🚀 Возможности

- ✅ Регистрация (имя, уникальный юзернейм, пароль)
- ✅ Авторизация (юзернейм, пароль)
- ✅ Поиск пользователей по юзернейму
- ✅ Личные сообщения
- ✅ Каналы (групповые чаты)
- ✅ Отправка текста, фото, видео
- ✅ Реакции на сообщения (❤️, 👍, 😂 и др.)
- ✅ Индикатор печати
- ✅ Онлайн-статус пользователей
- ✅ Ответы на сообщения
- ✅ Фиолетово-черный дизайн
- ✅ Полностью бесплатный хостинг на Render

## 📁 Структура проекта

```
render-messenger/
├── backend/           # Node.js + Express + Socket.io
│   ├── src/
│   │   ├── config/    # Конфигурация
│   │   ├── controllers/
│   │   ├── models/    # SQLite модели
│   │   ├── routes/    # API routes
│   │   ├── socket/    # WebSocket
│   │   ├── middleware/
│   │   └── server.js
│   ├── package.json
│   └── .env.example
│
├── frontend/          # React + Vite + Material UI
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── context/
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── package.json
│   └── vite.config.js
│
└── README.md          # Этот файл
```

## 🔧 Локальная разработка

### Требования
- Node.js 18+
- npm или yarn

### Установка и запуск бэкенда

```bash
cd backend
npm install
cp .env.example .env
npm run dev
```

Бэкенд будет доступен на `http://localhost:3001`

### Установка и запуск фронтенда

```bash
cd frontend
npm install
npm run dev
```

Фронтенд будет доступен на `http://localhost:5173`

## 🌐 Деплой на Render.com (БЕСПЛАТНО)

### Шаг 1: Подготовка GitHub репозитория

1. Создайте новый репозиторий на GitHub
2. Инициализируйте git в корне проекта:
```bash
git init
git add .
git commit -m "Initial commit"
git branch -M main
git remote add origin https://github.com/ВАШ_ЮЗЕРНЕЙМ/render-messenger.git
git push -u origin main
```

### Шаг 2: Деплой бэкенда

1. Зайдите на [dashboard.render.com](https://dashboard.render.com)
2. Нажмите **"New +"** → **"Web Service"**
3. Подключите ваш GitHub репозиторий
4. Настройте:
   - **Name**: `render-messenger-backend`
   - **Root Directory**: `backend`
   - **Build Command**: `npm install`
   - **Start Command**: `node src/server.js`
   - **Instance Type**: `Free`
5. Добавьте переменные окружения (Environment Variables):
   ```
   FRONTEND_URL=https://render-messenger-frontend.onrender.com
   JWT_SECRET=ваш-секретный-ключ-минимум-32-символа
   DATABASE_PATH=/tmp/database.db
   ```
6. Нажмите **"Create Web Service"**

⏳ Подождите пока сервис развернется (2-3 минуты)
📋 Скопируйте URL вашего бэкенда (например: `https://render-messenger-backend.onrender.com`)

### Шаг 3: Деплой фронтенда

1. В Render нажмите **"New +"** → **"Static Site"**
2. Подключите тот же GitHub репозиторий
3. Настройте:
   - **Name**: `render-messenger-frontend`
   - **Root Directory**: `frontend`
   - **Build Command**: `npm install && npm run build`
   - **Publish Directory**: `dist`
   - **Instance Type**: `Free`
4. Добавьте переменные окружения:
   ```
   VITE_SOCKET_URL=https://render-messenger-backend.onrender.com
   ```
5. Нажмите **"Create Static Site"**

⏳ Подождите пока сайт развернется (1-2 минуты)

### Шаг 4: Настройка CORS

В бэкенде обновите переменную `FRONTEND_URL` на URL вашего фронтенда:
1. Зайдите в ваш бэкенд сервис на Render
2. Перейдите в **"Environment"**
3. Измените `FRONTEND_URL` на реальный URL фронтенда
4. Нажмите **"Save Changes"** (сервис перезапустится)

### Шаг 5: Проверка

Откройте URL вашего фронтенда и проверьте:
- ✅ Страница регистрации/входа работает
- ✅ Можно зарегистрироваться
- ✅ Можно войти
- ✅ Поиск пользователей работает
- ✅ Сообщения отправляются в реальном времени

## 📝 Переменные окружения

### Бэкенд (.env)
```env
PORT=3001
FRONTEND_URL=https://render-messenger-frontend.onrender.com
JWT_SECRET=ваш-секретный-ключ
DATABASE_PATH=/tmp/database.db
```

### Фронтенд (.env)
```env
VITE_SOCKET_URL=https://render-messenger-backend.onrender.com
```

## 🔐 Безопасность

- Пароли хешируются с bcrypt
- JWT токены для авторизации
- CORS защита
- Валидация входных данных
- Защита от SQL-инъекций (prepared statements)

## 🗄️ База данных

Используется SQLite (better-sqlite3):
- Хранится в файле `database.db`
- На Render: `/tmp/database.db` (временное хранилище)
- ⚠️ **Важно**: На бесплатном тарифе Render база данных сбрасывается при каждом redeploy. Для продакшена используйте PostgreSQL.

## 📱 Технологии

### Бэкенд
- Node.js
- Express.js
- Socket.io (WebSocket)
- better-sqlite3 (база данных)
- bcryptjs (хеширование паролей)
- jsonwebtoken (JWT токены)
- multer (загрузка файлов)

### Фронтенд
- React 18
- Vite
- React Router
- Material UI (MUI)
- Socket.io-client
- Axios

## 🎨 Дизайн

- Основной цвет: `#9C27B0` (фиолетовый)
- Фон: `#0a0a0f` (почти черный)
- Вторичный фон: `#1a1a2e`
- Градиенты и неоновые эффекты

## 🐛 Известные проблемы

1. **База данных на бесплатном тарифе**: Сбрасывается при redeploy. Решение - использовать PostgreSQL.
2. **Файлы**: На бесплатном тарифе файлы хранятся временно. Для продакшена используйте AWS S3 или Cloudinary.
3. **Спящий режим**: Бесплатные сервисы уходят в спящий режим после 15 минут неактивности. Первая загрузка может занять 30-60 секунд.

## 🚀 Дополнительные возможности для продакшена

Для продакшена рекомендуется:
1. Заменить SQLite на PostgreSQL
2. Использовать AWS S3 или Cloudinary для хранения файлов
3. Добавить rate limiting
4. Настроить логирование
5. Добавить мониторинг (Sentry, LogRocket)
6. Настроить CI/CD

## 📄 Лицензия

MIT License - свободно используйте для своих проектов!

## 👨‍💻 Разработчик

Создано с ❤️ для команды NLP-Core-Team

---

**Наслаждайтесь общением в RENDER! 🟣**
