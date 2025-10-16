# bot.py - Основной файл Telegram бота
import os
import logging
from dotenv import load_dotenv
from telegram import Update, InlineKeyboardButton, InlineKeyboardMarkup
from telegram.ext import Application, CommandHandler, MessageHandler, CallbackQueryHandler, filters, ContextTypes

# Загружаем переменные окружения
load_dotenv()

# Настройка логирования
logging.basicConfig(
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s',
    level=logging.INFO
)
logger = logging.getLogger(__name__)

# Токен бота
BOT_TOKEN = os.getenv('TELEGRAM_BOT_TOKEN')
MINDEE_API_KEY = os.getenv('MINDEE_API_KEY')
OPENAI_API_KEY = os.getenv('OPENAI_API_KEY')

# Состояния пользователя
USER_STATES = {}

class BotStates:
    START = "start"
    WAITING_PASSPORT = "waiting_passport"
    CONFIRMING_PASSPORT = "confirming_passport"
    WAITING_VEHICLE = "waiting_vehicle"
    CONFIRMING_VEHICLE = "confirming_vehicle"
    SHOWING_QUOTE = "showing_quote"
    PROCESSING_PAYMENT = "processing_payment"
    GENERATING_POLICY = "generating_policy"

async def start(update: Update, context: ContextTypes.DEFAULT_TYPE) -> None:
    """Обработчик команды /start"""
    user_id = update.effective_user.id
    USER_STATES[user_id] = BotStates.START
    
    welcome_message = """
🚗 Добро пожаловать в бот автострахования!

Я помогу вам оформить страховку для вашего автомобиля всего за несколько минут.

Для начала мне понадобятся:
📄 Фото вашего паспорта
🚙 Фото документов на автомобиль

Стоимость страховки: $100

Готовы начать?
    """
    
    keyboard = [
        [InlineKeyboardButton("🚀 Начать оформление", callback_data="start_insurance")]
    ]
    reply_markup = InlineKeyboardMarkup(keyboard)
    
    await update.message.reply_text(welcome_message, reply_markup=reply_markup)

async def button_handler(update: Update, context: ContextTypes.DEFAULT_TYPE) -> None:
    """Обработчик нажатий на кнопки"""
    query = update.callback_query
    user_id = query.from_user.id
    
    await query.answer()
    
    if query.data == "start_insurance":
        USER_STATES[user_id] = BotStates.WAITING_PASSPORT
        
        message = """
📄 Шаг 1: Загрузите фото паспорта

Пожалуйста, сфотографируйте разворот паспорта с вашими данными.

Убедитесь, что:
✅ Фото четкое и читаемое
✅ Все данные видны
✅ Нет бликов и теней
        """
        
        await query.edit_message_text(message)
    
    elif query.data == "confirm_passport":
        USER_STATES[user_id] = BotStates.WAITING_VEHICLE
        
        message = """
🚙 Шаг 2: Загрузите фото документов на автомобиль

Пожалуйста, сфотографируйте:
- Свидетельство о регистрации ТС
- Или техпаспорт автомобиля

Убедитесь, что все данные четко видны.
        """
        
        await query.edit_message_text(message)
    
    elif query.data == "confirm_vehicle":
        USER_STATES[user_id] = BotStates.SHOWING_QUOTE
        
        message = """
💰 Ваша страховка готова!

📋 Детали полиса:
• Тип: Полное покрытие
• Срок: 12 месяцев
• Стоимость: $100

Включает:
✅ Ущерб от ДТП
✅ Угон и хищение
✅ Стихийные бедствия
✅ 24/7 поддержка

Оформляем?
        """
        
        keyboard = [
            [InlineKeyboardButton("✅ Оплатить $100", callback_data="pay_insurance")],
            [InlineKeyboardButton("❌ Отменить", callback_data="cancel")]
        ]
        reply_markup = InlineKeyboardMarkup(keyboard)
        
        await query.edit_message_text(message, reply_markup=reply_markup)
    
    elif query.data == "pay_insurance":
        USER_STATES[user_id] = BotStates.GENERATING_POLICY
        
        await query.edit_message_text("💳 Обрабатываем платеж...")
        
        # Имитация обработки платежа
        import asyncio
        await asyncio.sleep(2)
        
        await query.message.reply_text("""
✅ Платеж успешно обработан!

📄 Генерируем ваш страховой полис...
Это займет несколько секунд.
        """)
        
        # Имитация генерации полиса
        await asyncio.sleep(3)
        
        policy_message = """
🎉 Поздравляем! Ваш страховой полис готов!

📄 Полис №: INS-2024-001234
📅 Действует с: сегодня
📅 Действует до: через 12 месяцев

📧 Полис отправлен на вашу электронную почту
📱 Также сохранен в нашей системе

🆘 Поддержка 24/7: +1-800-INSURANCE

Спасибо за выбор нашей компании! 🚗💙
        """
        
        await query.message.reply_text(policy_message)
        USER_STATES[user_id] = BotStates.START

async def photo_handler(update: Update, context: ContextTypes.DEFAULT_TYPE) -> None:
    """Обработчик фотографий"""
    user_id = update.effective_user.id
    current_state = USER_STATES.get(user_id, BotStates.START)
    
    if current_state == BotStates.WAITING_PASSPORT:
        # Здесь должна быть интеграция с Mindee API для обработки паспорта
        await update.message.reply_text("📄 Обрабатываем ваш паспорт...")
        
        # Имитация обработки
        import asyncio
        await asyncio.sleep(2)
        
        USER_STATES[user_id] = BotStates.CONFIRMING_PASSPORT
        
        message = """
✅ Паспорт успешно обработан!

Извлеченные данные:
👤 ФИО: Иванов Иван Иванович
📅 Дата рождения: 01.01.1990
📍 Место рождения: г. Москва
🆔 Серия и номер: 1234 567890

Данные верны?
        """
        
        keyboard = [
            [InlineKeyboardButton("✅ Да, верно", callback_data="confirm_passport")],
            [InlineKeyboardButton("❌ Исправить", callback_data="edit_passport")]
        ]
        reply_markup = InlineKeyboardMarkup(keyboard)
        
        await update.message.reply_text(message, reply_markup=reply_markup)
    
    elif current_state == BotStates.WAITING_VEHICLE:
        # Здесь должна быть интеграция с Mindee API для обработки документов ТС
        await update.message.reply_text("🚙 Обрабатываем документы автомобиля...")
        
        # Имитация обработки
        import asyncio
        await asyncio.sleep(2)
        
        USER_STATES[user_id] = BotStates.CONFIRMING_VEHICLE
        
        message = """
✅ Документы автомобиля обработаны!

Данные автомобиля:
🚗 Марка: Toyota Camry
📅 Год выпуска: 2020
🔢 VIN: 1234567890ABCDEFG
🆔 Гос. номер: А123БВ777

Данные верны?
        """
        
        keyboard = [
            [InlineKeyboardButton("✅ Да, верно", callback_data="confirm_vehicle")],
            [InlineKeyboardButton("❌ Исправить", callback_data="edit_vehicle")]
        ]
        reply_markup = InlineKeyboardMarkup(keyboard)
        
        await update.message.reply_text(message, reply_markup=reply_markup)
    
    else:
        await update.message.reply_text("Пожалуйста, сначала начните процесс оформления командой /start")

async def error_handler(update: Update, context: ContextTypes.DEFAULT_TYPE) -> None:
    """Обработчик ошибок"""
    logger.warning('Update "%s" caused error "%s"', update, context.error)

def main() -> None:
    """Главная функция"""
    if not BOT_TOKEN:
        logger.error("TELEGRAM_BOT_TOKEN не найден в переменных окружения!")
        return
    
    # Создаем приложение
    application = Application.builder().token(BOT_TOKEN).build()
    
    # Добавляем обработчики
    application.add_handler(CommandHandler("start", start))
    application.add_handler(CallbackQueryHandler(button_handler))
    application.add_handler(MessageHandler(filters.PHOTO, photo_handler))
    
    # Добавляем обработчик ошибок
    application.add_error_handler(error_handler)
    
    # Запускаем бота
    logger.info("Бот запущен...")
    application.run_polling(allowed_updates=Update.ALL_TYPES)

if __name__ == '__main__':
    main()