import { useState, useRef } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Upload, FileImage, Loader2, CheckCircle, AlertCircle } from 'lucide-react';

interface DocumentUploadProps {
  type: 'passport' | 'vehicle';
  onUpload: (data: any) => void;
  isProcessing: boolean;
  setIsProcessing: (processing: boolean) => void;
}

export function DocumentUpload({ type, onUpload, isProcessing, setIsProcessing }: DocumentUploadProps) {
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    // Validate file type
    if (!file.type.startsWith('image/')) {
      setError('Please upload an image file (JPG, PNG, etc.)');
      return;
    }

    // Validate file size (max 10MB)
    if (file.size > 10 * 1024 * 1024) {
      setError('File size must be less than 10MB');
      return;
    }

    setError(null);
    setUploadedFile(file);
    processDocument(file);
  };

  const processDocument = async (file: File) => {
    setIsProcessing(true);
    setUploadProgress(0);

    // Simulate upload progress
    const progressInterval = setInterval(() => {
      setUploadProgress(prev => {
        if (prev >= 90) {
          clearInterval(progressInterval);
          return 90;
        }
        return prev + 10;
      });
    }, 200);

    try {
      // Simulate API processing delay
      await new Promise(resolve => setTimeout(resolve, 3000));

      // Mock extracted data based on document type
      const mockData = type === 'passport' ? {
        fullName: 'John Michael Smith',
        dateOfBirth: '1985-03-15',
        passportNumber: 'P123456789',
        nationality: 'United States'
      } : {
        make: 'Toyota',
        model: 'Camry',
        year: '2020',
        licensePlate: 'ABC-1234',
        vin: '1HGBH41JXMN109186'
      };

      setUploadProgress(100);
      setTimeout(() => {
        onUpload(mockData);
        setIsProcessing(false);
      }, 500);

    } catch (err) {
      setError('Failed to process document. Please try again.');
      setIsProcessing(false);
      setUploadProgress(0);
    }
  };

  const handleRetry = () => {
    setError(null);
    setUploadedFile(null);
    setUploadProgress(0);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <Card className="p-6 bg-white border-2 border-dashed border-gray-300 hover:border-blue-400 transition-colors">
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleFileSelect}
        className="hidden"
        disabled={isProcessing}
      />

      {!uploadedFile && !isProcessing && (
        <div className="text-center">
          <div className="mx-auto w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mb-4">
            <Upload className="h-8 w-8 text-blue-600" />
          </div>
          <h3 className="text-lg font-semibold text-gray-900 mb-2">
            Upload {type === 'passport' ? 'Passport' : 'Vehicle Registration'}
          </h3>
          <p className="text-gray-600 mb-4">
            Take a clear photo or select from your device
          </p>
          <Button 
            onClick={() => fileInputRef.current?.click()}
            className="bg-blue-600 hover:bg-blue-700"
          >
            <FileImage className="h-4 w-4 mr-2" />
            Choose File
          </Button>
          <p className="text-xs text-gray-500 mt-2">
            Supported formats: JPG, PNG • Max size: 10MB
          </p>
        </div>
      )}

      {uploadedFile && isProcessing && (
        <div className="text-center">
          <div className="mx-auto w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mb-4">
            <Loader2 className="h-8 w-8 text-blue-600 animate-spin" />
          </div>
          <h3 className="text-lg font-semibold text-gray-900 mb-2">
            Processing Document...
          </h3>
          <p className="text-gray-600 mb-4">
            Extracting information using AI
          </p>
          <div className="max-w-xs mx-auto">
            <Progress value={uploadProgress} className="mb-2" />
            <p className="text-sm text-gray-500">{uploadProgress}% complete</p>
          </div>
        </div>
      )}

      {uploadedFile && uploadProgress === 100 && !error && (
        <div className="text-center">
          <div className="mx-auto w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mb-4">
            <CheckCircle className="h-8 w-8 text-green-600" />
          </div>
          <h3 className="text-lg font-semibold text-gray-900 mb-2">
            Document Processed Successfully!
          </h3>
          <p className="text-gray-600">
            Information extracted and ready for review
          </p>
        </div>
      )}

      {error && (
        <div className="text-center">
          <div className="mx-auto w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mb-4">
            <AlertCircle className="h-8 w-8 text-red-600" />
          </div>
          <h3 className="text-lg font-semibold text-red-900 mb-2">
            Upload Failed
          </h3>
          <p className="text-red-600 mb-4">{error}</p>
          <Button 
            onClick={handleRetry}
            variant="outline"
            className="border-red-300 text-red-600 hover:bg-red-50"
          >
            Try Again
          </Button>
        </div>
      )}
    </Card>
  );
}