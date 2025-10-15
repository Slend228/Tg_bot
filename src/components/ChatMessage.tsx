import { Bot, User } from 'lucide-react';
import { Card } from '@/components/ui/card';

interface ChatMessageProps {
  type: 'bot' | 'user';
  message: string;
  timestamp?: string;
}

export function ChatMessage({ type, message, timestamp }: ChatMessageProps) {
  return (
    <div className={`flex ${type === 'user' ? 'justify-end' : 'justify-start'} mb-4`}>
      <div className={`flex items-start space-x-3 max-w-[80%] ${type === 'user' ? 'flex-row-reverse space-x-reverse' : ''}`}>
        <div className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center ${
          type === 'bot' ? 'bg-blue-600' : 'bg-gray-600'
        }`}>
          {type === 'bot' ? (
            <Bot className="h-4 w-4 text-white" />
          ) : (
            <User className="h-4 w-4 text-white" />
          )}
        </div>
        
        <Card className={`p-3 ${
          type === 'bot' 
            ? 'bg-blue-50 border-blue-200' 
            : 'bg-gray-100 border-gray-200'
        }`}>
          <p className="text-sm text-gray-800 leading-relaxed">{message}</p>
          {timestamp && (
            <p className="text-xs text-gray-500 mt-1">{timestamp}</p>
          )}
        </Card>
      </div>
    </div>
  );
}