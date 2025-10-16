// bot.js - Основной файл Telegram бота на Node.js
require('dotenv').config();
const TelegramBot = require('node-telegram-bot-api');

// Получаем токен из переменных окружения
const token = process.env.TELEGRAM_BOT_TOKEN;
const mindeeApiKey = process.env.MINDEE_API_KEY;
const openaiApiKey = process.env.OPENAI_API_KEY;

// Проверяем наличие токена
if (!token) {
    console.error('❌ ОШИБКА: TELEGRAM_BOT_TOKEN не найден в .env файле!');
    console.log('📝 Создайте файл .env и добавьте ваш токен бота');
    process.exit(1);
}

// Создаем бота
const bot = new TelegramBot(token, { polling: true });

// Состояния пользователей
const userStates = {};

// Константы состояний
const STATES = {
    START: 'start',
    WAITING_PASSPORT: 'waiting_passport',
    CONFIRMING_PASSPORT: 'confirming_passport',
    WAITING_VEHICLE: 'waiting_vehicle',
    CONFIRMING_VEHICLE: 'confirming_vehicle',
    SHOWING_QUOTE: 'showing_quote',
    PROCESSING_PAYMENT: 'processing_payment'
};

// Обработчик команды /start
bot.onText(/\/start/, (msg) => {
    const chatId = msg.chat.id;
    const userId = msg.from.id;
    
    userStates[userId] = STATES.START;
    
    const welcomeMessage = `
🚗 Добро пожаловать в бот автострахования!

Я помогу вам оформить страховку для вашего автомобиля всего за несколько минут.

Для начала мне понадобятся:
📄 Фото вашего паспорта
🚙 Фото документов на автомобиль

Стоимость страховки: $100

Готовы начать?
    `;
    
    const options = {
        reply_markup: {
            inline_keyboard: [
                [{ text: '🚀 Начать оформление', callback_data: 'start_insurance' }]
            ]
        }
    };
    
    bot.sendMessage(chatId, welcomeMessage, options);
});

// Обработчик нажатий на кнопки
bot.on('callback_query', async (callbackQuery) => {
    const message = callbackQuery.message;
    const data = callbackQuery.data;
    const chatId = message.chat.id;
    const userId = callbackQuery.from.id;
    
    // Отвечаем на callback query
    await bot.answerCallbackQuery(callbackQuery.id);
    
    switch (data) {
        case 'start_insurance':
            userStates[userId] = STATES.WAITING_PASSPORT;
            
            const passportMessage = `
📄 Шаг 1: Загрузите фото паспорта

Пожалуйста, сфотографируйте разворот паспорта с вашими данными.

Убедитесь, что:
✅ Фото четкое и читаемое
✅ Все данные видны
✅ Нет бликов и теней
            `;
            
            bot.editMessageText(passportMessage, {
                chat_id: chatId,
                message_id: message.message_id
            });
            break;
            
        case 'confirm_passport':
            userStates[userId] = STATES.WAITING_VEHICLE;
            
            const vehicleMessage = `
🚙 Шаг 2: Загрузите фото документов на автомобиль

Пожалуйста, сфотографируйте:
- Свидетельство о регистрации ТС
- Или техпаспорт автомобиля

Убедитесь, что все данные четко видны.
            `;
            
            bot.editMessageText(vehicleMessage, {
                chat_id: chatId,
                message_id: message.message_id
            });
            break;
            
        case 'confirm_vehicle':
            userStates[userId] = STATES.SHOWING_QUOTE;
            
            const quoteMessage = `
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
            `;
            
            const quoteOptions = {
                chat_id: chatId,
                message_id: message.message_id,
                reply_markup: {
                    inline_keyboard: [
                        [{ text: '✅ Оплатить $100', callback_data: 'pay_insurance' }],
                        [{ text: '❌ Отменить', callback_data: 'cancel' }]
                    ]
                }
            };
            
            bot.editMessageText(quoteMessage, quoteOptions);
            break;
            
        case 'pay_insurance':
            userStates[userId] = STATES.PROCESSING_PAYMENT;
            
            bot.editMessageText('💳 Обрабатываем платеж...', {
                chat_id: chatId,
                message_id: message.message_id
            });
            
            // Имитация обработки платежа
            setTimeout(() => {
                bot.sendMessage(chatId, `
✅ Платеж успешно обработан!

📄 Генерируем ваш страховой полис...
Это займет несколько секунд.
                `);
                
                // Имитация генерации полиса
                setTimeout(() => {
                    const policyMessage = `
🎉 Поздравляем! Ваш страховой полис готов!

📄 Полис №: INS-2024-${Math.floor(Math.random() * 100000)}
📅 Действует с: ${new Date().toLocaleDateString('ru-RU')}
📅 Действует до: ${new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toLocaleDateString('ru-RU')}

📧 Полис отправлен на вашу электронную почту
📱 Также сохранен в нашей системе

🆘 Поддержка 24/7: +1-800-INSURANCE

Спасибо за выбор нашей компании! 🚗💙
                    `;
                    
                    bot.sendMessage(chatId, policyMessage);
                    userStates[userId] = STATES.START;
                }, 3000);
            }, 2000);
            break;
            
        case 'cancel':
            bot.editMessageText('❌ Оформление отменено. Для начала нового оформления отправьте /start', {
                chat_id: chatId,
                message_id: message.message_id
            });
            userStates[userId] = STATES.START;
            break;
    }
});

// Обработчик фотографий
bot.on('photo', async (msg) => {
    const chatId = msg.chat.id;
    const userId = msg.from.id;
    const currentState = userStates[userId] || STATES.START;
    
    if (currentState === STATES.WAITING_PASSPORT) {
        // Обработка фото паспорта
        bot.sendMessage(chatId, '📄 Обрабатываем ваш паспорт...');
        
        // Имитация обработки с Mindee API
        setTimeout(() => {
            userStates[userId] = STATES.CONFIRMING_PASSPORT;
            
            const confirmMessage = `
✅ Паспорт успешно обработан!

Извлеченные данные:
👤 ФИО: Иванов Иван Иванович
📅 Дата рождения: 01.01.1990
📍 Место рождения: г. Москва
🆔 Серия и номер: 1234 567890

Данные верны?
            `;
            
            const options = {
                reply_markup: {
                    inline_keyboard: [
                        [{ text: '✅ Да, верно', callback_data: 'confirm_passport' }],
                        [{ text: '❌ Исправить', callback_data: 'edit_passport' }]
                    ]
                }
            };
            
            bot.sendMessage(chatId, confirmMessage, options);
        }, 2000);
        
    } else if (currentState === STATES.WAITING_VEHICLE) {
        // Обработка фото документов ТС
        bot.sendMessage(chatId, '🚙 Обрабатываем документы автомобиля...');
        
        // Имитация обработки с Mindee API
        setTimeout(() => {
            userStates[userId] = STATES.CONFIRMING_VEHICLE;
            
            const confirmMessage = `
✅ Документы автомобиля обработаны!

Данные автомобиля:
🚗 Марка: Toyota Camry
📅 Год выпуска: 2020
🔢 VIN: 1234567890ABCDEFG
🆔 Гос. номер: А123БВ777

Данные верны?
            `;
            
            const options = {
                reply_markup: {
                    inline_keyboard: [
                        [{ text: '✅ Да, верно', callback_data: 'confirm_vehicle' }],
                        [{ text: '❌ Исправить', callback_data: 'edit_vehicle' }]
                    ]
                }
            };
            
            bot.sendMessage(chatId, confirmMessage, options);
        }, 2000);
        
    } else {
        bot.sendMessage(chatId, 'Пожалуйста, сначала начните процесс оформления командой /start');
    }
});

// Обработчик текстовых сообщений
bot.on('message', (msg) => {
    const chatId = msg.chat.id;
    
    // Игнорируем команды и фото (они обрабатываются отдельно)
    if (msg.text && !msg.text.startsWith('/') && !msg.photo) {
        bot.sendMessage(chatId, 'Для начала работы отправьте команду /start');
    }
});

// Обработчик ошибок
bot.on('error', (error) => {
    console.error('❌ Ошибка бота:', error);
});

// Обработчик ошибок polling
bot.on('polling_error', (error) => {
    console.error('❌ Ошибка polling:', error);
});

console.log('🤖 Бот запущен и готов к работе!');
console.log('📱 Найдите вашего бота в Telegram и отправьте /start');
console.log('🛑 Для остановки нажмите Ctrl+C');

// Graceful shutdown
process.on('SIGINT', () => {
    console.log('\n🛑 Остановка бота...');
    bot.stopPolling();
    process.exit(0);
});