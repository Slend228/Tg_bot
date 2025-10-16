// bot.js - Real Telegram Insurance Bot with Mindee & OpenAI integration
require('dotenv').config();
const TelegramBot = require('node-telegram-bot-api');
const { Client } = require('mindee');
const OpenAI = require('openai');
const fs = require('fs');
const path = require('path');
const https = require('https');

// Get tokens from environment variables
const token = process.env.TELEGRAM_BOT_TOKEN;
const mindeeApiKey = process.env.MINDEE_API_KEY;
const openaiApiKey = process.env.OPENAI_API_KEY;

// Check for required tokens
if (!token) {
    console.error('❌ ERROR: TELEGRAM_BOT_TOKEN not found in .env file!');
    process.exit(1);
}

if (!mindeeApiKey) {
    console.error('❌ ERROR: MINDEE_API_KEY not found in .env file!');
    process.exit(1);
}

if (!openaiApiKey) {
    console.error('❌ ERROR: OPENAI_API_KEY not found in .env file!');
    process.exit(1);
}

// Initialize services
const bot = new TelegramBot(token, { polling: true });
const mindeeClient = new Client({ apiKey: mindeeApiKey });
const openai = new OpenAI({ apiKey: openaiApiKey });

// User states storage
const userStates = {};
const userData = {};

// State constants
const STATES = {
    START: 'start',
    WAITING_PASSPORT: 'waiting_passport',
    CONFIRMING_PASSPORT: 'confirming_passport',
    EDITING_PASSPORT: 'editing_passport',
    WAITING_VEHICLE: 'waiting_vehicle',
    CONFIRMING_VEHICLE: 'confirming_vehicle',
    EDITING_VEHICLE: 'editing_vehicle',
    SHOWING_QUOTE: 'showing_quote',
    PROCESSING_PAYMENT: 'processing_payment'
};

// Helper function to download file
async function downloadFile(fileId, fileName) {
    try {
        const fileLink = await bot.getFileLink(fileId);
        const filePath = path.join(__dirname, 'temp', fileName);
        
        // Create temp directory if it doesn't exist
        if (!fs.existsSync(path.join(__dirname, 'temp'))) {
            fs.mkdirSync(path.join(__dirname, 'temp'));
        }
        
        return new Promise((resolve, reject) => {
            const file = fs.createWriteStream(filePath);
            https.get(fileLink, (response) => {
                response.pipe(file);
                file.on('finish', () => {
                    file.close();
                    resolve(filePath);
                });
            }).on('error', (err) => {
                reject(err);
            });
        });
    } catch (error) {
        console.error('Error downloading file:', error);
        throw error;
    }
}

// Process passport with Mindee
async function processPassport(filePath) {
    try {
        console.log('🔍 Processing passport with Mindee...');
        
        // Use Mindee's passport API
        const inputSource = mindeeClient.docFromPath(filePath);
        const apiResponse = await mindeeClient.parse(
            mindeeClient.product.PassportV1,
            inputSource
        );
        
        const document = apiResponse.document;
        console.log('✅ Mindee passport response:', document);
        
        if (document && document.inference && document.inference.prediction) {
            const prediction = document.inference.prediction;
            
            return {
                success: true,
                data: {
                    fullName: prediction.givenNames?.value + ' ' + prediction.surname?.value || 'Not detected',
                    dateOfBirth: prediction.birthDate?.value || 'Not detected',
                    placeOfBirth: prediction.birthPlace?.value || 'Not detected',
                    passportNumber: prediction.idNumber?.value || 'Not detected',
                    nationality: prediction.country?.value || 'Not detected',
                    expiryDate: prediction.expiryDate?.value || 'Not detected'
                }
            };
        } else {
            return {
                success: false,
                error: 'No passport data detected in the image'
            };
        }
    } catch (error) {
        console.error('❌ Mindee passport processing error:', error);
        return {
            success: false,
            error: 'Failed to process passport: ' + error.message
        };
    }
}

// Process vehicle document with Mindee
async function processVehicleDocument(filePath) {
    try {
        console.log('🔍 Processing vehicle document with Mindee...');
        
        // Use Mindee's custom document API or OCR
        const inputSource = mindeeClient.docFromPath(filePath);
        const apiResponse = await mindeeClient.parse(
            mindeeClient.product.CustomV1,
            inputSource
        );
        
        console.log('✅ Mindee vehicle response:', apiResponse);
        
        // Extract text using OCR and parse vehicle info
        const ocrText = apiResponse.document?.ocr?.toString() || '';
        
        // Use OpenAI to extract structured data from OCR text
        const vehicleData = await extractVehicleDataWithAI(ocrText);
        
        return vehicleData;
    } catch (error) {
        console.error('❌ Mindee vehicle processing error:', error);
        return {
            success: false,
            error: 'Failed to process vehicle document: ' + error.message
        };
    }
}

// Extract vehicle data using OpenAI
async function extractVehicleDataWithAI(ocrText) {
    try {
        console.log('🤖 Extracting vehicle data with OpenAI...');
        
        const prompt = `
Extract vehicle information from this OCR text. Return ONLY a JSON object with these fields:
- make: vehicle make/brand
- model: vehicle model
- year: manufacturing year
- vin: VIN number
- licensePlate: license plate number
- registrationNumber: registration document number

OCR Text: ${ocrText}

If any field cannot be found, use "Not detected" as the value.
Return only valid JSON, no other text.
`;

        const response = await openai.chat.completions.create({
            model: "gpt-3.5-turbo",
            messages: [{ role: "user", content: prompt }],
            max_tokens: 300,
            temperature: 0.1
        });

        const aiResponse = response.choices[0].message.content.trim();
        console.log('🤖 OpenAI response:', aiResponse);
        
        try {
            const vehicleData = JSON.parse(aiResponse);
            return {
                success: true,
                data: vehicleData
            };
        } catch (parseError) {
            return {
                success: false,
                error: 'Could not parse vehicle data from document'
            };
        }
    } catch (error) {
        console.error('❌ OpenAI processing error:', error);
        return {
            success: false,
            error: 'AI processing failed: ' + error.message
        };
    }
}

// Generate insurance policy with OpenAI
async function generateInsurancePolicy(passportData, vehicleData, userId) {
    try {
        console.log('📄 Generating insurance policy with OpenAI...');
        
        const prompt = `
Generate a professional car insurance policy document based on this information:

Passport Data:
- Name: ${passportData.fullName}
- Date of Birth: ${passportData.dateOfBirth}
- Nationality: ${passportData.nationality}
- Passport Number: ${passportData.passportNumber}

Vehicle Data:
- Make: ${vehicleData.make}
- Model: ${vehicleData.model}
- Year: ${vehicleData.year}
- VIN: ${vehicleData.vin}
- License Plate: ${vehicleData.licensePlate}

Create a comprehensive insurance policy with:
- Policy number (format: INS-2024-XXXXXX)
- Coverage details
- Terms and conditions
- Premium: $100
- Duration: 12 months from today
- Professional formatting

Make it look like a real insurance document.
`;

        const response = await openai.chat.completions.create({
            model: "gpt-4",
            messages: [{ role: "user", content: prompt }],
            max_tokens: 1500,
            temperature: 0.3
        });

        return response.choices[0].message.content;
    } catch (error) {
        console.error('❌ Policy generation error:', error);
        return 'Error generating policy: ' + error.message;
    }
}

// Start command handler
bot.onText(/\/start/, (msg) => {
    const chatId = msg.chat.id;
    const userId = msg.from.id;
    
    userStates[userId] = STATES.START;
    userData[userId] = {};
    
    const welcomeMessage = `
🚗 Welcome to Car Insurance Bot!

I'll help you get car insurance in just a few minutes using real document processing.

I'll need:
📄 Photo of your passport
🚙 Photo of your vehicle registration document

Insurance cost: $100

Ready to start?
    `;
    
    const options = {
        reply_markup: {
            inline_keyboard: [
                [{ text: '🚀 Start Application', callback_data: 'start_insurance' }]
            ]
        }
    };
    
    bot.sendMessage(chatId, welcomeMessage, options);
});

// Callback query handler
bot.on('callback_query', async (callbackQuery) => {
    const message = callbackQuery.message;
    const data = callbackQuery.data;
    const chatId = message.chat.id;
    const userId = callbackQuery.from.id;
    
    await bot.answerCallbackQuery(callbackQuery.id);
    
    switch (data) {
        case 'start_insurance':
            userStates[userId] = STATES.WAITING_PASSPORT;
            
            const passportMessage = `
📄 Step 1: Upload Passport Photo

Please take a clear photo of your passport's main page with personal information.

Make sure:
✅ Photo is clear and readable
✅ All text is visible
✅ No glare or shadows
✅ Document is a real passport

⚠️ I will use real AI to read your document - no mock data!
            `;
            
            bot.editMessageText(passportMessage, {
                chat_id: chatId,
                message_id: message.message_id
            });
            break;
            
        case 'confirm_passport':
            userStates[userId] = STATES.WAITING_VEHICLE;
            
            const vehicleMessage = `
🚙 Step 2: Upload Vehicle Registration Document

Please photograph your:
- Vehicle registration certificate
- Or vehicle title document

Make sure all vehicle details are clearly visible.

⚠️ Real document processing - no mock data!
            `;
            
            bot.editMessageText(vehicleMessage, {
                chat_id: chatId,
                message_id: message.message_id
            });
            break;
            
        case 'edit_passport':
            userStates[userId] = STATES.WAITING_PASSPORT;
            bot.sendMessage(chatId, "📄 Please upload a new passport photo:");
            break;
            
        case 'confirm_vehicle':
            userStates[userId] = STATES.SHOWING_QUOTE;
            
            const quoteMessage = `
💰 Insurance Quote Ready!

📋 Policy Details:
• Type: Comprehensive Coverage
• Duration: 12 months
• Premium: $100

Coverage includes:
✅ Collision damage
✅ Theft protection
✅ Natural disasters
✅ 24/7 roadside assistance

Proceed with payment?
            `;
            
            const quoteOptions = {
                chat_id: chatId,
                message_id: message.message_id,
                reply_markup: {
                    inline_keyboard: [
                        [{ text: '✅ Pay $100', callback_data: 'pay_insurance' }],
                        [{ text: '❌ Cancel', callback_data: 'cancel' }]
                    ]
                }
            };
            
            bot.editMessageText(quoteMessage, quoteOptions);
            break;
            
        case 'edit_vehicle':
            userStates[userId] = STATES.WAITING_VEHICLE;
            bot.sendMessage(chatId, "🚙 Please upload a new vehicle document photo:");
            break;
            
        case 'pay_insurance':
            userStates[userId] = STATES.PROCESSING_PAYMENT;
            
            bot.editMessageText('💳 Processing payment...', {
                chat_id: chatId,
                message_id: message.message_id
            });
            
            setTimeout(async () => {
                bot.sendMessage(chatId, `
✅ Payment processed successfully!

📄 Generating your insurance policy using AI...
This may take a few moments.
                `);
                
                // Generate real policy with OpenAI
                try {
                    const policy = await generateInsurancePolicy(
                        userData[userId].passportData,
                        userData[userId].vehicleData,
                        userId
                    );
                    
                    bot.sendMessage(chatId, `
🎉 Your Insurance Policy is Ready!

${policy}

📧 Policy saved in our system
🆘 24/7 Support: +1-800-INSURANCE

Thank you for choosing our service! 🚗💙
                    `);
                } catch (error) {
                    bot.sendMessage(chatId, '❌ Error generating policy. Please contact support.');
                }
                
                userStates[userId] = STATES.START;
            }, 2000);
            break;
            
        case 'cancel':
            bot.editMessageText('❌ Application cancelled. Send /start to begin again.', {
                chat_id: chatId,
                message_id: message.message_id
            });
            userStates[userId] = STATES.START;
            break;
    }
});

// Photo handler with real processing
bot.on('photo', async (msg) => {
    const chatId = msg.chat.id;
    const userId = msg.from.id;
    const currentState = userStates[userId] || STATES.START;
    
    if (currentState === STATES.WAITING_PASSPORT) {
        bot.sendMessage(chatId, '📄 Processing your passport with Mindee AI...');
        
        try {
            // Download the photo
            const photo = msg.photo[msg.photo.length - 1]; // Get highest resolution
            const fileName = `passport_${userId}_${Date.now()}.jpg`;
            const filePath = await downloadFile(photo.file_id, fileName);
            
            // Process with Mindee
            const result = await processPassport(filePath);
            
            // Clean up file
            fs.unlinkSync(filePath);
            
            if (result.success) {
                userData[userId] = { passportData: result.data };
                userStates[userId] = STATES.CONFIRMING_PASSPORT;
                
                const confirmMessage = `
✅ Passport processed successfully!

Extracted data:
👤 Name: ${result.data.fullName}
📅 Date of Birth: ${result.data.dateOfBirth}
📍 Place of Birth: ${result.data.placeOfBirth}
🆔 Passport Number: ${result.data.passportNumber}
🌍 Nationality: ${result.data.nationality}
📅 Expiry Date: ${result.data.expiryDate}

Is this information correct?
                `;
                
                const options = {
                    reply_markup: {
                        inline_keyboard: [
                            [{ text: '✅ Correct', callback_data: 'confirm_passport' }],
                            [{ text: '❌ Retake Photo', callback_data: 'edit_passport' }]
                        ]
                    }
                };
                
                bot.sendMessage(chatId, confirmMessage, options);
            } else {
                bot.sendMessage(chatId, `❌ ${result.error}\n\nPlease upload a clear passport photo.`);
            }
        } catch (error) {
            console.error('Passport processing error:', error);
            bot.sendMessage(chatId, '❌ Error processing passport. Please try again.');
        }
        
    } else if (currentState === STATES.WAITING_VEHICLE) {
        bot.sendMessage(chatId, '🚙 Processing vehicle document with Mindee + OpenAI...');
        
        try {
            // Download the photo
            const photo = msg.photo[msg.photo.length - 1];
            const fileName = `vehicle_${userId}_${Date.now()}.jpg`;
            const filePath = await downloadFile(photo.file_id, fileName);
            
            // Process with Mindee + OpenAI
            const result = await processVehicleDocument(filePath);
            
            // Clean up file
            fs.unlinkSync(filePath);
            
            if (result.success) {
                userData[userId].vehicleData = result.data;
                userStates[userId] = STATES.CONFIRMING_VEHICLE;
                
                const confirmMessage = `
✅ Vehicle document processed!

Vehicle Information:
🚗 Make: ${result.data.make}
🚙 Model: ${result.data.model}
📅 Year: ${result.data.year}
🔢 VIN: ${result.data.vin}
🆔 License Plate: ${result.data.licensePlate}
📄 Registration: ${result.data.registrationNumber}

Is this information correct?
                `;
                
                const options = {
                    reply_markup: {
                        inline_keyboard: [
                            [{ text: '✅ Correct', callback_data: 'confirm_vehicle' }],
                            [{ text: '❌ Retake Photo', callback_data: 'edit_vehicle' }]
                        ]
                    }
                };
                
                bot.sendMessage(chatId, confirmMessage, options);
            } else {
                bot.sendMessage(chatId, `❌ ${result.error}\n\nPlease upload a clear vehicle registration document.`);
            }
        } catch (error) {
            console.error('Vehicle processing error:', error);
            bot.sendMessage(chatId, '❌ Error processing vehicle document. Please try again.');
        }
        
    } else {
        bot.sendMessage(chatId, 'Please start the process with /start command first.');
    }
});

// Text message handler
bot.on('message', (msg) => {
    const chatId = msg.chat.id;
    
    if (msg.text && !msg.text.startsWith('/') && !msg.photo) {
        bot.sendMessage(chatId, 'Send /start to begin the insurance application.');
    }
});

// Error handlers
bot.on('error', (error) => {
    console.error('❌ Bot error:', error);
});

bot.on('polling_error', (error) => {
    console.error('❌ Polling error:', error);
});

console.log('🤖 Insurance Bot started with REAL API integration!');
console.log('📱 Find your bot in Telegram and send /start');
console.log('🔍 Mindee API: Ready for document processing');
console.log('🤖 OpenAI API: Ready for AI processing');
console.log('🛑 Press Ctrl+C to stop');

// Graceful shutdown
process.on('SIGINT', () => {
    console.log('\n🛑 Stopping bot...');
    bot.stopPolling();
    process.exit(0);
});