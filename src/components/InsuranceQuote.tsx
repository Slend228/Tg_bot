import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Shield, CheckCircle, Clock, DollarSign, X } from 'lucide-react';

interface InsuranceQuoteProps {
  passportData: any;
  vehicleData: any;
  onAccept: () => void;
  onDecline: () => void;
}

export function InsuranceQuote({ passportData, vehicleData, onAccept, onDecline }: InsuranceQuoteProps) {
  const coverageItems = [
    { name: 'Liability Coverage', amount: '$100,000', included: true },
    { name: 'Collision Coverage', amount: '$50,000', included: true },
    { name: 'Comprehensive Coverage', amount: '$50,000', included: true },
    { name: 'Personal Injury Protection', amount: '$25,000', included: true },
    { name: 'Uninsured Motorist', amount: '$50,000', included: true },
    { name: 'Roadside Assistance', amount: '24/7', included: true },
  ];

  return (
    <Card className="p-6 bg-white border border-gray-200">
      <div className="text-center mb-6">
        <div className="mx-auto w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mb-4">
          <Shield className="h-8 w-8 text-green-600" />
        </div>
        <h3 className="text-2xl font-bold text-gray-900 mb-2">Your Insurance Quote</h3>
        <p className="text-gray-600">Comprehensive coverage for your {vehicleData?.year} {vehicleData?.make} {vehicleData?.model}</p>
      </div>

      {/* Quote Summary */}
      <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg p-6 mb-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <p className="text-sm text-gray-600">Monthly Premium</p>
            <p className="text-3xl font-bold text-blue-600">$100</p>
          </div>
          <div className="text-right">
            <Badge className="bg-green-100 text-green-800 mb-2">
              <CheckCircle className="h-3 w-3 mr-1" />
              Best Value
            </Badge>
            <p className="text-sm text-gray-600">Annual: $1,200</p>
          </div>
        </div>
        
        <div className="flex items-center space-x-4 text-sm text-gray-600">
          <div className="flex items-center">
            <Clock className="h-4 w-4 mr-1" />
            <span>Instant Coverage</span>
          </div>
          <div className="flex items-center">
            <DollarSign className="h-4 w-4 mr-1" />
            <span>No Hidden Fees</span>
          </div>
        </div>
      </div>

      {/* Coverage Details */}
      <div className="mb-6">
        <h4 className="text-lg font-semibold text-gray-900 mb-4">Coverage Included</h4>
        <div className="space-y-3">
          {coverageItems.map((item, index) => (
            <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
              <div className="flex items-center space-x-3">
                <CheckCircle className="h-5 w-5 text-green-600" />
                <span className="font-medium text-gray-900">{item.name}</span>
              </div>
              <span className="text-gray-600 font-medium">{item.amount}</span>
            </div>
          ))}
        </div>
      </div>

      <Separator className="my-6" />

      {/* Policy Holder Info */}
      <div className="mb-6">
        <h4 className="text-lg font-semibold text-gray-900 mb-4">Policy Details</h4>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <p className="text-sm text-gray-600">Policy Holder</p>
            <p className="font-medium text-gray-900">{passportData?.fullName}</p>
          </div>
          <div className="space-y-2">
            <p className="text-sm text-gray-600">Vehicle</p>
            <p className="font-medium text-gray-900">{vehicleData?.year} {vehicleData?.make} {vehicleData?.model}</p>
          </div>
          <div className="space-y-2">
            <p className="text-sm text-gray-600">License Plate</p>
            <p className="font-medium text-gray-900">{vehicleData?.licensePlate}</p>
          </div>
          <div className="space-y-2">
            <p className="text-sm text-gray-600">Policy Term</p>
            <p className="font-medium text-gray-900">12 Months</p>
          </div>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex space-x-4">
        <Button 
          onClick={onAccept}
          className="flex-1 bg-green-600 hover:bg-green-700 text-white"
          size="lg"
        >
          <CheckCircle className="h-5 w-5 mr-2" />
          Accept Quote & Pay $100
        </Button>
        <Button 
          onClick={onDecline}
          variant="outline"
          className="border-red-300 text-red-600 hover:bg-red-50"
          size="lg"
        >
          <X className="h-5 w-5 mr-2" />
          Decline
        </Button>
      </div>

      <p className="text-xs text-gray-500 text-center mt-4">
        By accepting this quote, you agree to our terms and conditions. Coverage begins immediately upon payment.
      </p>
    </Card>
  );
}