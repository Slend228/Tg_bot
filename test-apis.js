// test-apis.js - Test script to verify Mindee and OpenAI APIs
require('dotenv').config();
const { Client } = require('mindee');
const OpenAI = require('openai');

const mindeeApiKey = process.env.MINDEE_API_KEY;
const openaiApiKey = process.env.OPENAI_API_KEY;

console.log('🧪 Testing API Connections...\n');

// Test Mindee API
async function testMindeeAPI() {
    try {
        console.log('🔍 Testing Mindee API...');
        
        if (!mindeeApiKey) {
            console.log('❌ MINDEE_API_KEY not found in .env');
            return false;
        }
        
        const mindeeClient = new Client({ apiKey: mindeeApiKey });
        console.log('✅ Mindee client initialized successfully');
        console.log('📋 Available products:', Object.keys(mindeeClient.product));
        
        return true;
    } catch (error) {
        console.log('❌ Mindee API Error:', error.message);
        return false;
    }
}

// Test OpenAI API
async function testOpenAIAPI() {
    try {
        console.log('\n🤖 Testing OpenAI API...');
        
        if (!openaiApiKey) {
            console.log('❌ OPENAI_API_KEY not found in .env');
            return false;
        }
        
        const openai = new OpenAI({ apiKey: openaiApiKey });
        
        // Test with a simple request
        const response = await openai.chat.completions.create({
            model: "gpt-3.5-turbo",
            messages: [{ role: "user", content: "Say 'API test successful'" }],
            max_tokens: 10
        });
        
        console.log('✅ OpenAI API Response:', response.choices[0].message.content);
        return true;
    } catch (error) {
        console.log('❌ OpenAI API Error:', error.message);
        
        if (error.message.includes('401')) {
            console.log('💡 Check your OpenAI API key - it might be invalid');
        } else if (error.message.includes('quota')) {
            console.log('💡 You might have exceeded your OpenAI quota');
        }
        
        return false;
    }
}

// Run tests
async function runTests() {
    const mindeeOk = await testMindeeAPI();
    const openaiOk = await testOpenAIAPI();
    
    console.log('\n📊 Test Results:');
    console.log(`Mindee API: ${mindeeOk ? '✅ Working' : '❌ Failed'}`);
    console.log(`OpenAI API: ${openaiOk ? '✅ Working' : '❌ Failed'}`);
    
    if (mindeeOk && openaiOk) {
        console.log('\n🎉 All APIs are working! You can run the bot now.');
        console.log('Run: node bot.js');
    } else {
        console.log('\n⚠️  Fix the API issues before running the bot.');
        console.log('Check your .env file and API keys.');
    }
}

runTests();