
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { Shield, User, Key, ArrowRight } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import Header from '@/components/Header';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSlot,
} from '@/components/ui/input-otp';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';

// Define form schemas
const phoneFormSchema = z.object({
  phone: z.string().min(10, { message: "Phone number must be at least 10 digits" }),
});

const otpFormSchema = z.object({
  otp: z.string().min(6, { message: "OTP must be 6 digits" }),
});

const AdminLogin = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [step, setStep] = useState<'phone' | 'otp'>('phone');
  const [phoneNumber, setPhoneNumber] = useState('');
  
  // Phone number form
  const phoneForm = useForm<z.infer<typeof phoneFormSchema>>({
    resolver: zodResolver(phoneFormSchema),
    defaultValues: {
      phone: '',
    },
  });

  // OTP form
  const otpForm = useForm<z.infer<typeof otpFormSchema>>({
    resolver: zodResolver(otpFormSchema),
    defaultValues: {
      otp: '',
    },
  });

  const onPhoneSubmit = (data: z.infer<typeof phoneFormSchema>) => {
    // In a real app, this would call an API to send the OTP
    console.log('Sending OTP to:', data.phone);
    setPhoneNumber(data.phone);
    toast({
      title: "OTP Sent",
      description: `A verification code has been sent to ${data.phone}`,
    });
    setStep('otp');
  };

  const onOtpSubmit = (data: z.infer<typeof otpFormSchema>) => {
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
      otpForm.reset();
    }
  };

  // For debugging - log when the component mounts
  React.useEffect(() => {
    console.log('AdminLogin component mounted');
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-50 to-white">
      <Header />
      
      <div className="container mx-auto max-w-md py-12">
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
              <Form {...phoneForm}>
                <form onSubmit={phoneForm.handleSubmit(onPhoneSubmit)} className="space-y-4">
                  <FormField
                    control={phoneForm.control}
                    name="phone"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Phone Number</FormLabel>
                        <FormControl>
                          <div className="flex relative">
                            <User className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground" />
                            <Input 
                              {...field} 
                              placeholder="Enter your phone number" 
                              className="pl-10"
                              type="tel"
                            />
                          </div>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  
                  <Button type="submit" className="w-full">
                    Send Verification Code
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>
                </form>
              </Form>
            ) : (
              <Form {...otpForm}>
                <form onSubmit={otpForm.handleSubmit(onOtpSubmit)} className="space-y-4">
                  <FormField
                    control={otpForm.control}
                    name="otp"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Verification Code</FormLabel>
                        <FormControl>
                          <InputOTP maxLength={6} {...field}>
                            <InputOTPGroup>
                              <InputOTPSlot index={0} />
                              <InputOTPSlot index={1} />
                              <InputOTPSlot index={2} />
                              <InputOTPSlot index={3} />
                              <InputOTPSlot index={4} />
                              <InputOTPSlot index={5} />
                            </InputOTPGroup>
                          </InputOTP>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  
                  <div className="space-y-2">
                    <Button type="submit" className="w-full">
                      Verify & Login
                      <Key className="ml-2 h-4 w-4" />
                    </Button>
                    
                    <Button
                      type="button"
                      variant="outline"
                      className="w-full"
                      onClick={() => setStep('phone')}
                    >
                      Back to Phone Entry
                    </Button>
                  </div>
                </form>
              </Form>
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
      </div>
    </div>
  );
};

export default AdminLogin;
