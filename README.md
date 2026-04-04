# STEW — стриминговый сервис

Пользователи могут искать фильмы, просматривать жанры, смотреть трейлеры и добавлять фильмы в избранное.

## Стек

- **React 18** + **TypeScript**
- **Redux Toolkit** — глобальное состояние (аутентификация, сессия)
- **React Router v6** — клиентская маршрутизация
- **Axios** — HTTP-клиент с поддержкой `withCredentials` для сессионных cookie
- **CSS Modules** + кастомные CSS-переменные (без UI-библиотек)
- **Vite** — сборка и dev-сервер

## Функциональность

### Главная страница
- Случайный фильм с постером, описанием и кнопкой обновления
- Топ-10 фильмов по IMDb-рейтингу

### Жанры
- Список всех жанров в виде карточек
- Страница жанра с фильтрацией фильмов и **инфинити-скроллом** (подгрузка по 10 штук)

### Фильм
- Постер, полная информация (год, жанры, рейтинг, хронометраж, описание)
- Просмотр трейлера в модальном окне (YouTube embed)
- Добавление / удаление из избранного

### Поиск
- Поиск по названию с **debounce 300 мс** прямо из хедера
- Выпадающий список результатов с постером, годом, жанром и рейтингом

### Аутентификация
- Регистрация и вход через модальное окно
- Сессия на основе cookie — авторизация сохраняется при перезагрузке страницы
- Валидация форм с подсветкой незаполненных полей
- После входа в хедере отображается имя пользователя

### Аккаунт
- Личная информация пользователя
- Список фильмов, добавленных в избранное

## Структура проекта

```
src/
├── api/            # Axios-клиент и функции запросов
│   ├── client.ts
│   ├── auth.ts
│   ├── movies.ts
│   └── favorites.ts
├── components/     # Переиспользуемые компоненты
│   ├── AuthModal/
│   ├── GenreCard/
│   ├── Layout/     # Header, Footer, Layout
│   ├── Modal/
│   ├── MovieCard/
│   ├── SearchModal/
│   └── TrailerModal/
├── pages/          # Страницы приложения
│   ├── HomePage/
│   ├── GenresPage/
│   ├── GenrePage/
│   ├── MoviePage/
│   └── AccountPage/
├── store/          # Redux Toolkit
│   ├── slices/authSlice.ts
│   ├── hooks.ts
│   └── index.ts
├── types/          # TypeScript-интерфейсы
├── utils/          # Утилиты (маппинг изображений жанров)
├── styles/         # Глобальные стили и переменные
└── App.tsx
```

## Запуск

```bash
# Установка зависимостей
npm install

# Dev-сервер
npm run dev

# Сборка
npm run build
```

## API

Проект использует публичный API Skillbox:  
`https://cinemaguide.skillbox.cc`

Документация: https://cinemaguide.skillbox.cc/docs/

Аутентификация работает через сессионные cookie — запросы отправляются с опцией `withCredentials: true`.

## Лицензия

MIT License

Copyright (c) 2026

Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.
