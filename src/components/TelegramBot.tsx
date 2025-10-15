import { useState } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { MessageSquare, Bot, User, Shield, FileText, Camera, CheckCircle, AlertCircle } from 'lucide-react';
import { ChatMessage } from './ChatMessage';
import { DocumentUpload } from './DocumentUpload';
import { DataConfirmation } from './DataConfirmation';
import { InsuranceQuote } from './InsuranceQuote';
import { PolicyGeneration } from './PolicyGeneration';

export type BotStep = 
  | 'welcome'
  | 'passport-upload'
  | 'passport-confirm'
  | 'vehicle-upload'
  | 'vehicle-confirm'
  | 'quote'
  | 'payment'
  | 'policy-generation'
  | 'completed';

export interface ExtractedData {
  passport?: {
    fullName: string;
    dateOfBirth: string;
    passportNumber: string;
    nationality: string;
  };
  vehicle?: {
    make: string;
    model: string;
    year: string;
    licensePlate: string;
    vin: string;
  };
}

export default function TelegramBot() {
  const [currentStep, setCurrentStep] = useState<BotStep>('welcome');
  const [extractedData, setExtractedData] = useState<ExtractedData>({});
  const [isProcessing, setIsProcessing] = useState(false);

  const handleStepChange = (step: BotStep) => {
    setCurrentStep(step);
  };

  const handleDataExtracted = (type: 'passport' | 'vehicle', data: any) => {
    setExtractedData(prev => ({
      ...prev,
      [type]: data
    }));
  };

  const renderCurrentStep = () => {
    switch (currentStep) {
      case 'welcome':
        return (
          <div className="space-y-4">
            <ChatMessage
              type="bot"
              message="🚗 Welcome to CarGuard Insurance Bot! I'll help you get car insurance in just a few minutes."
            />
            <ChatMessage
              type="bot"
              message="To get started, I'll need to collect some documents from you. The process is simple and secure."
            />
            <div className="flex justify-center">
              <Button 
                onClick={() => handleStepChange('passport-upload')}
                className="bg-blue-600 hover:bg-blue-700"
              >
                Start Insurance Application
              </Button>
            </div>
          </div>
        );

      case 'passport-upload':
        return (
          <div className="space-y-4">
            <ChatMessage
              type="bot"
              message="📋 First, I need your passport information. Please upload a clear photo of your passport."
            />
            <DocumentUpload
              type="passport"
              onUpload={(data) => {
                handleDataExtracted('passport', data);
                handleStepChange('passport-confirm');
              }}
              isProcessing={isProcessing}
              setIsProcessing={setIsProcessing}
            />
          </div>
        );

      case 'passport-confirm':
        return (
          <div className="space-y-4">
            <ChatMessage
              type="bot"
              message="✅ Great! I've extracted your passport information. Please review and confirm the details:"
            />
            <DataConfirmation
              type="passport"
              data={extractedData.passport}
              onConfirm={() => handleStepChange('vehicle-upload')}
              onEdit={(data) => handleDataExtracted('passport', data)}
            />
          </div>
        );

      case 'vehicle-upload':
        return (
          <div className="space-y-4">
            <ChatMessage
              type="bot"
              message="🚙 Now I need your vehicle registration document. Please upload a clear photo of your vehicle registration."
            />
            <DocumentUpload
              type="vehicle"
              onUpload={(data) => {
                handleDataExtracted('vehicle', data);
                handleStepChange('vehicle-confirm');
              }}
              isProcessing={isProcessing}
              setIsProcessing={setIsProcessing}
            />
          </div>
        );

      case 'vehicle-confirm':
        return (
          <div className="space-y-4">
            <ChatMessage
              type="bot"
              message="🔍 Perfect! I've extracted your vehicle information. Please review and confirm:"
            />
            <DataConfirmation
              type="vehicle"
              data={extractedData.vehicle}
              onConfirm={() => handleStepChange('quote')}
              onEdit={(data) => handleDataExtracted('vehicle', data)}
            />
          </div>
        );

      case 'quote':
        return (
          <div className="space-y-4">
            <ChatMessage
              type="bot"
              message="💰 Based on your information, here's your insurance quote:"
            />
            <InsuranceQuote
              passportData={extractedData.passport}
              vehicleData={extractedData.vehicle}
              onAccept={() => handleStepChange('payment')}
              onDecline={() => handleStepChange('welcome')}
            />
          </div>
        );

      case 'payment':
        return (
          <div className="space-y-4">
            <ChatMessage
              type="bot"
              message="💳 Processing your payment..."
            />
            <div className="flex justify-center">
              <Button 
                onClick={() => handleStepChange('policy-generation')}
                className="bg-green-600 hover:bg-green-700"
              >
                Confirm Payment ($100)
              </Button>
            </div>
          </div>
        );

      case 'policy-generation':
        return (
          <div className="space-y-4">
            <ChatMessage
              type="bot"
              message="📄 Generating your insurance policy..."
            />
            <PolicyGeneration
              passportData={extractedData.passport}
              vehicleData={extractedData.vehicle}
              onComplete={() => handleStepChange('completed')}
            />
          </div>
        );

      case 'completed':
        return (
          <div className="space-y-4">
            <ChatMessage
              type="bot"
              message="🎉 Congratulations! Your car insurance policy has been generated and sent to you."
            />
            <div className="flex justify-center">
              <Button 
                onClick={() => {
                  setCurrentStep('welcome');
                  setExtractedData({});
                }}
                variant="outline"
              >
                Start New Application
              </Button>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-4">
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <Card className="mb-6 p-6 bg-white shadow-lg">
          <div className="flex items-center space-x-4">
            <div className="bg-blue-600 p-3 rounded-full">
              <Bot className="h-8 w-8 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">CarGuard Insurance Bot</h1>
              <p className="text-gray-600">Powered by AI • Secure Document Processing</p>
            </div>
            <div className="ml-auto">
              <Badge variant="secondary" className="bg-green-100 text-green-800">
                <Shield className="h-3 w-3 mr-1" />
                Secure
              </Badge>
            </div>
          </div>
        </Card>

        {/* Progress Indicator */}
        <Card className="mb-6 p-4 bg-white shadow-sm">
          <div className="flex items-center justify-between text-sm">
            <div className={`flex items-center space-x-2 ${['welcome', 'passport-upload', 'passport-confirm'].includes(currentStep) ? 'text-blue-600' : 'text-gray-400'}`}>
              <FileText className="h-4 w-4" />
              <span>Documents</span>
            </div>
            <div className={`flex items-center space-x-2 ${['vehicle-upload', 'vehicle-confirm'].includes(currentStep) ? 'text-blue-600' : 'text-gray-400'}`}>
              <Camera className="h-4 w-4" />
              <span>Vehicle Info</span>
            </div>
            <div className={`flex items-center space-x-2 ${['quote', 'payment'].includes(currentStep) ? 'text-blue-600' : 'text-gray-400'}`}>
              <MessageSquare className="h-4 w-4" />
              <span>Quote</span>
            </div>
            <div className={`flex items-center space-x-2 ${['policy-generation', 'completed'].includes(currentStep) ? 'text-green-600' : 'text-gray-400'}`}>
              <CheckCircle className="h-4 w-4" />
              <span>Policy</span>
            </div>
          </div>
        </Card>

        {/* Chat Interface */}
        <Card className="p-6 bg-white shadow-lg min-h-[500px]">
          <div className="space-y-6">
            {renderCurrentStep()}
          </div>
        </Card>

        {/* Footer */}
        <div className="mt-6 text-center text-sm text-gray-500">
          <p>🔒 Your data is encrypted and secure • Powered by Mindee API & OpenAI</p>
        </div>
      </div>
    </div>
  );
}