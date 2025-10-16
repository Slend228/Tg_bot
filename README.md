# 🚀 БЫСТРЫЙ СТАРТ - Telegram Insurance Bot

## 📋 Что нужно сделать:

### 1. Создать Telegram бота
- Найти @BotFather в Telegram
- Отправить `/newbot`
- Получить токен (например: `1234567890:ABCdefGHI...`)

### 2. Получить API ключи
- **Mindee**: https://platform.mindee.com/ (для обработки документов)
- **OpenAI**: https://platform.openai.com/ (для ИИ, ключ начинается с `sk-`)

### 3. Создать Node.js проект
```bash
mkdir telegram-bot
cd telegram-bot
npm init -y
npm install node-telegram-bot-api mindee openai dotenv axios
```

### 4. Создать файл .env
```env
TELEGRAM_BOT_TOKEN=ваш_токен_от_botfather
MINDEE_API_KEY=ваш_ключ_mindee
OPENAI_API_KEY=ваш_ключ_openai
```

### 5. Скопировать код бота
- Скопировать код из `bot_example.js` в файл `bot.js`

### 6. Запустить бота
```bash
node bot.js
```

### 7. Тестировать
- Найти бота в Telegram
- Отправить `/start`

## 📁 Файлы в проекте:
- `bot_example.js` - готовый код бота
- `package_example.json` - пример package.json
- `.env.example` - пример файла с ключами
- `SETUP_INSTRUCTIONS.md` - подробная инструкция

## ❗ Важно:
- Все ключи вставлять в .env БЕЗ кавычек
- Проверить что нет лишних пробелов
- Файл .env должен быть в корне проекта

## 🆘 Если не работает:
1. Проверить все ключи в .env
2. Убедиться что установлены зависимости
3. Проверить интернет соединение