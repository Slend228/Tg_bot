import { useState, useEffect } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { FileText, Download, CheckCircle, Loader2 } from 'lucide-react';

interface PolicyGenerationProps {
  passportData: any;
  vehicleData: any;
  onComplete: () => void;
}

export function PolicyGeneration({ passportData, vehicleData, onComplete }: PolicyGenerationProps) {
  const [progress, setProgress] = useState(0);
  const [currentStep, setCurrentStep] = useState('');
  const [isComplete, setIsComplete] = useState(false);

  const steps = [
    'Analyzing coverage requirements...',
    'Generating policy terms...',
    'Creating legal documentation...',
    'Finalizing policy details...',
    'Preparing delivery...'
  ];

  useEffect(() => {
    const generatePolicy = async () => {
      for (let i = 0; i < steps.length; i++) {
        setCurrentStep(steps[i]);
        
        // Simulate processing time for each step
        const stepDuration = 1000 + Math.random() * 1000;
        const stepProgress = ((i + 1) / steps.length) * 100;
        
        await new Promise(resolve => {
          const interval = setInterval(() => {
            setProgress(prev => {
              const newProgress = Math.min(prev + 2, stepProgress);
              if (newProgress >= stepProgress) {
                clearInterval(interval);
                resolve(undefined);
              }
              return newProgress;
            });
          }, stepDuration / 50);
        });
      }
      
      setCurrentStep('Policy generated successfully!');
      setIsComplete(true);
      
      // Auto-complete after showing success
      setTimeout(() => {
        onComplete();
      }, 2000);
    };

    generatePolicy();
  }, [onComplete]);

  const policyNumber = `CG-${Date.now().toString().slice(-8)}`;
  const effectiveDate = new Date().toLocaleDateString();

  return (
    <Card className="p-6 bg-white border border-gray-200">
      <div className="text-center mb-6">
        <div className={`mx-auto w-16 h-16 rounded-full flex items-center justify-center mb-4 ${
          isComplete ? 'bg-green-100' : 'bg-blue-100'
        }`}>
          {isComplete ? (
            <CheckCircle className="h-8 w-8 text-green-600" />
          ) : (
            <Loader2 className="h-8 w-8 text-blue-600 animate-spin" />
          )}
        </div>
        <h3 className="text-2xl font-bold text-gray-900 mb-2">
          {isComplete ? 'Policy Generated!' : 'Generating Your Policy'}
        </h3>
        <p className="text-gray-600">
          {isComplete 
            ? 'Your insurance policy is ready for download'
            : 'Please wait while we create your personalized insurance policy'
          }
        </p>
      </div>

      {/* Progress Section */}
      <div className="mb-6">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm font-medium text-gray-700">Progress</span>
          <span className="text-sm text-gray-500">{Math.round(progress)}%</span>
        </div>
        <Progress value={progress} className="mb-3" />
        <p className="text-sm text-gray-600 text-center">{currentStep}</p>
      </div>

      {/* Policy Preview */}
      {isComplete && (
        <div className="bg-gray-50 rounded-lg p-4 mb-6">
          <div className="flex items-center space-x-3 mb-4">
            <FileText className="h-6 w-6 text-blue-600" />
            <div>
              <h4 className="font-semibold text-gray-900">CarGuard Insurance Policy</h4>
              <p className="text-sm text-gray-600">Policy #{policyNumber}</p>
            </div>
          </div>
          
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <p className="text-gray-600">Policy Holder</p>
              <p className="font-medium text-gray-900">{passportData?.fullName}</p>
            </div>
            <div>
              <p className="text-gray-600">Effective Date</p>
              <p className="font-medium text-gray-900">{effectiveDate}</p>
            </div>
            <div>
              <p className="text-gray-600">Vehicle</p>
              <p className="font-medium text-gray-900">{vehicleData?.year} {vehicleData?.make} {vehicleData?.model}</p>
            </div>
            <div>
              <p className="text-gray-600">Premium</p>
              <p className="font-medium text-gray-900">$100/month</p>
            </div>
          </div>
        </div>
      )}

      {/* Action Buttons */}
      {isComplete && (
        <div className="space-y-3">
          <Button 
            className="w-full bg-blue-600 hover:bg-blue-700"
            size="lg"
          >
            <Download className="h-5 w-5 mr-2" />
            Download Policy Document
          </Button>
          <p className="text-xs text-gray-500 text-center">
            Your policy has also been sent to your email address
          </p>
        </div>
      )}
    </Card>
  );
}