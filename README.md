# 🚀 REAL API INTEGRATION - Telegram Insurance Bot

## ✅ What's Fixed:

1. **English localization** - All messages in English
2. **Real Mindee integration** - Actual passport document processing
3. **Real OpenAI integration** - AI-powered vehicle data extraction
4. **Working edit buttons** - All buttons now functional
5. **No mock data** - Only real document scanning

## 🧪 Testing Your APIs

**BEFORE running the bot, test your APIs:**

```bash
node test-apis.js
```

This will verify:
- ✅ Mindee API connection
- ✅ OpenAI API connection
- ✅ Your API keys are valid

## 📋 Setup Steps:

### 1. Install Dependencies
```bash
npm install node-telegram-bot-api mindee openai dotenv axios
```

### 2. Create .env File
```env
TELEGRAM_BOT_TOKEN=your_bot_token_here
MINDEE_API_KEY=your_mindee_key_here
OPENAI_API_KEY=your_openai_key_here
```

### 3. Test APIs First
```bash
node test-apis.js
```

### 4. Run Bot
```bash
node bot.js
```

## 🔍 How Real Processing Works:

### Passport Processing:
- Uses **Mindee Passport API** 
- Extracts: Name, DOB, Passport Number, Nationality, etc.
- Real OCR - no mock data

### Vehicle Document Processing:
- Uses **Mindee OCR** to extract text
- **OpenAI GPT** parses the OCR text
- Extracts: Make, Model, Year, VIN, License Plate

### Policy Generation:
- **OpenAI GPT-4** creates real insurance policy
- Uses actual extracted data
- Professional formatting

## 🚨 Important Notes:

1. **Real Documents Required**: Bot will only work with actual passport/vehicle documents
2. **API Costs**: Each document scan costs credits on Mindee/OpenAI
3. **Clear Photos**: Documents must be clearly visible and readable
4. **Supported Formats**: JPG/PNG photos only

## 🔧 Troubleshooting:

### If Mindee fails:
- Check API key is correct
- Ensure you have credits on Mindee account
- Photo must be clear and contain actual document

### If OpenAI fails:
- Check API key starts with 'sk-'
- Ensure you have credits/quota
- Check your OpenAI account status

### If buttons don't work:
- Restart the bot: Ctrl+C then `node bot.js`
- Check console for errors

## 📱 Testing with Real Documents:

1. **Passport**: Use actual passport photo
2. **Vehicle**: Use real registration/title document
3. **Quality**: Ensure photos are clear, well-lit, no glare

The bot will now:
- ❌ Reject non-document images
- ✅ Extract real data from documents
- ✅ Show actual processing results
- ✅ Generate real insurance policies

## 🎯 Expected Behavior:

- Upload random image → "No passport data detected"
- Upload passport → Real extracted data shown
- Upload vehicle doc → Real vehicle info extracted
- All buttons work and respond correctly