# Telegram Car Insurance Bot - Инструкция по запуску

## Обзор
Этот проект состоит из двух частей:
1. **React Frontend** (текущий проект) - демонстрационный интерфейс
2. **Python Telegram Bot** - основной бот для Telegram

## 1. Настройка переменных окружения

Вам понадобятся следующие API ключи:

### Обязательные переменные:
- `TELEGRAM_BOT_TOKEN` - токен вашего бота от @BotFather
- `MINDEE_API_KEY` - ключ API от Mindee для обработки документов
- `OPENAI_API_KEY` - ключ API от OpenAI для ИИ общения

### Как получить токены:

#### Telegram Bot Token:
1. Найдите @BotFather в Telegram
2. Отправьте `/newbot`
3. Следуйте инструкциям для создания бота
4. Скопируйте полученный токен

#### Mindee API Key:
1. Зарегистрируйтесь на https://platform.mindee.com/
2. Перейдите в раздел API Keys
3. Создайте новый ключ API

#### OpenAI API Key:
1. Зарегистрируйтесь на https://platform.openai.com/
2. Перейдите в API Keys
3. Создайте новый секретный ключ

## 2. Создание Python бота

Создайте новую папку для Python проекта:

```bash
mkdir telegram-insurance-bot
cd telegram-insurance-bot
```

### Структура проекта:
```
telegram-insurance-bot/
├── bot.py                 # Главный файл бота
├── requirements.txt       # Зависимости Python
├── .env                  # Переменные окружения
├── handlers/
│   ├── __init__.py
│   ├── document_handler.py
│   └── insurance_handler.py
├── services/
│   ├── __init__.py
│   ├── mindee_service.py
│   └── openai_service.py
└── utils/
    ├── __init__.py
    └── helpers.py
```

### requirements.txt:
```
python-telegram-bot==20.7
mindee==4.8.0
openai==1.3.0
python-dotenv==1.0.0
requests==2.31.0
Pillow==10.1.0
```

### .env файл:
```
TELEGRAM_BOT_TOKEN=your_bot_token_here
MINDEE_API_KEY=your_mindee_api_key_here
OPENAI_API_KEY=your_openai_api_key_here
```

## 3. Установка и запуск

### Установка зависимостей:
```bash
pip install -r requirements.txt
```

### Запуск бота:
```bash
python bot.py
```

## 4. Тестирование

1. Запустите Python бота
2. Найдите вашего бота в Telegram по имени
3. Отправьте `/start` для начала работы
4. Следуйте инструкциям бота

## 5. React Frontend (текущий проект)

Этот React проект служит для:
- Демонстрации интерфейса бота
- Визуализации процесса страхования
- Тестирования компонентов UI

### Запуск React приложения:
```bash
npm install
npm run dev
```

## Структура взаимодействия

```
Пользователь → Telegram Bot (Python) → APIs (Mindee, OpenAI)
                     ↓
              React Frontend (демо)
```

## Возможные проблемы и решения

### Ошибка "Bot token invalid":
- Проверьте правильность токена бота
- Убедитесь, что токен не содержит лишних пробелов

### Ошибка API Mindee:
- Проверьте правильность API ключа
- Убедитесь, что у вас есть кредиты на аккаунте

### Ошибка OpenAI API:
- Проверьте правильность API ключа
- Убедитесь, что у вас есть доступ к API

## Следующие шаги

1. Получите все необходимые API ключи
2. Создайте Python проект по указанной структуре
3. Настройте переменные окружения
4. Запустите бота и протестируйте

Нужна помощь с созданием конкретных файлов Python кода?