
import React from 'react';
import { z } from 'zod';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Key } from 'lucide-react';
import { Button } from '@/components/ui/button';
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

// Define form schema
const otpFormSchema = z.object({
  otp: z.string().min(6, { message: "OTP must be 6 digits" }),
});

export type OtpFormData = z.infer<typeof otpFormSchema>;

interface OtpFormProps {
  onSubmit: (data: OtpFormData) => void;
  onBackToPhone: () => void;
  phoneNumber: string;
}

const OtpForm: React.FC<OtpFormProps> = ({ onSubmit, onBackToPhone, phoneNumber }) => {
  // OTP form
  const form = useForm<OtpFormData>({
    resolver: zodResolver(otpFormSchema),
    defaultValues: {
      otp: '',
    },
  });

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <FormField
          control={form.control}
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
            onClick={onBackToPhone}
          >
            Back to Phone Entry
          </Button>
        </div>
      </form>
    </Form>
  );
};

export default OtpForm;
