
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Shield } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import PhoneForm, { PhoneFormData } from './PhoneForm';
import OtpForm, { OtpFormData } from './OtpForm';

const AdminLoginCard: React.FC = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [step, setStep] = useState<'phone' | 'otp'>('phone');
  const [phoneNumber, setPhoneNumber] = useState('');

  const handlePhoneSubmit = (data: PhoneFormData) => {
    // In a real app, this would call an API to send the OTP
    console.log('Sending OTP to:', data.phone);
    setPhoneNumber(data.phone);
    toast({
      title: "OTP Sent",
      description: `A verification code has been sent to ${data.phone}`,
    });
    setStep('otp');
  };

  const handleOtpSubmit = (data: OtpFormData) => {
    // In a real app, this would verify the OTP with an API
    console.log('Verifying OTP:', data.otp);
    
    // Simulating validation - in a real app this would check against a server
    // For testing purposes, the valid OTP is 123456
    if (data.otp === '123456') {
      toast({
        title: "Success",
        description: "Authentication successful. Redirecting to dashboard.",
      });
      
      // Add a delay before redirecting to allow the toast to be seen
      setTimeout(() => {
        navigate('/admin-dashboard');
      }, 1500);
    } else {
      toast({
        title: "Invalid OTP",
        description: "The verification code you entered is incorrect. Please try again.",
        variant: "destructive",
      });
    }
  };

  const handleBackToPhone = () => {
    setStep('phone');
  };

  return (
    <Card className="w-full">
      <CardHeader className="space-y-1">
        <div className="flex justify-center mb-4">
          <div className="p-2 rounded-full bg-primary/10">
            <Shield className="h-10 w-10 text-primary" />
          </div>
        </div>
        <CardTitle className="text-2xl font-bold text-center">Admin Login</CardTitle>
        <CardDescription className="text-center">
          {step === 'phone' 
            ? "Enter your phone number to receive a verification code" 
            : "Enter the 6-digit verification code sent to your phone"}
        </CardDescription>
      </CardHeader>
      
      <CardContent>
        {step === 'phone' ? (
          <PhoneForm onSubmit={handlePhoneSubmit} />
        ) : (
          <OtpForm 
            onSubmit={handleOtpSubmit} 
            onBackToPhone={handleBackToPhone}
            phoneNumber={phoneNumber}
          />
        )}
      </CardContent>
      
      <CardFooter className="flex justify-center">
        <p className="text-sm text-muted-foreground">
          {step === 'phone' 
            ? "You'll receive a 6-digit verification code"
            : `Code sent to ${phoneNumber}`}
        </p>
      </CardFooter>
    </Card>
  );
};

export default AdminLoginCard;
