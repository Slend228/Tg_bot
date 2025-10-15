import { useState } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { CheckCircle, Edit3, User, Car } from 'lucide-react';

interface DataConfirmationProps {
  type: 'passport' | 'vehicle';
  data: any;
  onConfirm: () => void;
  onEdit: (data: any) => void;
}

export function DataConfirmation({ type, data, onConfirm, onEdit }: DataConfirmationProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [editedData, setEditedData] = useState(data);

  const handleSaveEdit = () => {
    onEdit(editedData);
    setIsEditing(false);
  };

  const handleFieldChange = (field: string, value: string) => {
    setEditedData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const renderPassportFields = () => (
    <div className="space-y-4">
      <div>
        <Label htmlFor="fullName">Full Name</Label>
        {isEditing ? (
          <Input
            id="fullName"
            value={editedData.fullName || ''}
            onChange={(e) => handleFieldChange('fullName', e.target.value)}
            className="mt-1"
          />
        ) : (
          <p className="mt-1 p-2 bg-gray-50 rounded border">{data?.fullName}</p>
        )}
      </div>
      
      <div>
        <Label htmlFor="dateOfBirth">Date of Birth</Label>
        {isEditing ? (
          <Input
            id="dateOfBirth"
            type="date"
            value={editedData.dateOfBirth || ''}
            onChange={(e) => handleFieldChange('dateOfBirth', e.target.value)}
            className="mt-1"
          />
        ) : (
          <p className="mt-1 p-2 bg-gray-50 rounded border">{data?.dateOfBirth}</p>
        )}
      </div>
      
      <div>
        <Label htmlFor="passportNumber">Passport Number</Label>
        {isEditing ? (
          <Input
            id="passportNumber"
            value={editedData.passportNumber || ''}
            onChange={(e) => handleFieldChange('passportNumber', e.target.value)}
            className="mt-1"
          />
        ) : (
          <p className="mt-1 p-2 bg-gray-50 rounded border">{data?.passportNumber}</p>
        )}
      </div>
      
      <div>
        <Label htmlFor="nationality">Nationality</Label>
        {isEditing ? (
          <Input
            id="nationality"
            value={editedData.nationality || ''}
            onChange={(e) => handleFieldChange('nationality', e.target.value)}
            className="mt-1"
          />
        ) : (
          <p className="mt-1 p-2 bg-gray-50 rounded border">{data?.nationality}</p>
        )}
      </div>
    </div>
  );

  const renderVehicleFields = () => (
    <div className="space-y-4">
      <div>
        <Label htmlFor="make">Make</Label>
        {isEditing ? (
          <Input
            id="make"
            value={editedData.make || ''}
            onChange={(e) => handleFieldChange('make', e.target.value)}
            className="mt-1"
          />
        ) : (
          <p className="mt-1 p-2 bg-gray-50 rounded border">{data?.make}</p>
        )}
      </div>
      
      <div>
        <Label htmlFor="model">Model</Label>
        {isEditing ? (
          <Input
            id="model"
            value={editedData.model || ''}
            onChange={(e) => handleFieldChange('model', e.target.value)}
            className="mt-1"
          />
        ) : (
          <p className="mt-1 p-2 bg-gray-50 rounded border">{data?.model}</p>
        )}
      </div>
      
      <div>
        <Label htmlFor="year">Year</Label>
        {isEditing ? (
          <Input
            id="year"
            value={editedData.year || ''}
            onChange={(e) => handleFieldChange('year', e.target.value)}
            className="mt-1"
          />
        ) : (
          <p className="mt-1 p-2 bg-gray-50 rounded border">{data?.year}</p>
        )}
      </div>
      
      <div>
        <Label htmlFor="licensePlate">License Plate</Label>
        {isEditing ? (
          <Input
            id="licensePlate"
            value={editedData.licensePlate || ''}
            onChange={(e) => handleFieldChange('licensePlate', e.target.value)}
            className="mt-1"
          />
        ) : (
          <p className="mt-1 p-2 bg-gray-50 rounded border">{data?.licensePlate}</p>
        )}
      </div>
      
      <div>
        <Label htmlFor="vin">VIN Number</Label>
        {isEditing ? (
          <Input
            id="vin"
            value={editedData.vin || ''}
            onChange={(e) => handleFieldChange('vin', e.target.value)}
            className="mt-1"
          />
        ) : (
          <p className="mt-1 p-2 bg-gray-50 rounded border">{data?.vin}</p>
        )}
      </div>
    </div>
  );

  return (
    <Card className="p-6 bg-white border border-gray-200">
      <div className="flex items-center space-x-3 mb-6">
        <div className={`p-2 rounded-full ${type === 'passport' ? 'bg-blue-100' : 'bg-green-100'}`}>
          {type === 'passport' ? (
            <User className="h-5 w-5 text-blue-600" />
          ) : (
            <Car className="h-5 w-5 text-green-600" />
          )}
        </div>
        <h3 className="text-lg font-semibold text-gray-900">
          {type === 'passport' ? 'Passport Information' : 'Vehicle Information'}
        </h3>
      </div>

      {type === 'passport' ? renderPassportFields() : renderVehicleFields()}

      <div className="flex space-x-3 mt-6">
        {isEditing ? (
          <>
            <Button 
              onClick={handleSaveEdit}
              className="bg-green-600 hover:bg-green-700"
            >
              <CheckCircle className="h-4 w-4 mr-2" />
              Save Changes
            </Button>
            <Button 
              onClick={() => {
                setIsEditing(false);
                setEditedData(data);
              }}
              variant="outline"
            >
              Cancel
            </Button>
          </>
        ) : (
          <>
            <Button 
              onClick={onConfirm}
              className="bg-blue-600 hover:bg-blue-700"
            >
              <CheckCircle className="h-4 w-4 mr-2" />
              Confirm & Continue
            </Button>
            <Button 
              onClick={() => setIsEditing(true)}
              variant="outline"
            >
              <Edit3 className="h-4 w-4 mr-2" />
              Edit Information
            </Button>
          </>
        )}
      </div>
    </Card>
  );
}