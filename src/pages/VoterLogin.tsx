
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useVoting } from "@/context/VotingContext";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import Header from "@/components/Header";
import { supabase } from "@/lib/supabase";

const voterLoginSchema = z.object({
  aadhaarNumber: z
    .string()
    .min(12, { message: "Aadhaar number must be 12 digits" })
    .max(12, { message: "Aadhaar number must be 12 digits" })
    .regex(/^\d+$/, { message: "Aadhaar number must contain only digits" }),
});

const VoterLogin = () => {
  const { voters, refreshData } = useVoting();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);

  const form = useForm<z.infer<typeof voterLoginSchema>>({
    resolver: zodResolver(voterLoginSchema),
    defaultValues: {
      aadhaarNumber: "",
    },
  });

  const onSubmit = async (values: z.infer<typeof voterLoginSchema>) => {
    setLoading(true);
    
    try {
      // First try to get the voter from Supabase or local storage
      const { data: voterData, error } = await supabase
        .from('users')
        .select('*')
        .eq('aadhaar_number', values.aadhaarNumber)
        .single();
      
      if (error && !error.message.includes('Supabase not configured')) {
        console.error('Error fetching voter:', error);
        toast.error("Error verifying voter");
        setLoading(false);
        return;
      }
      
      if (voterData) {
        // Refresh data to make sure we have the latest state
        await refreshData();
        
        toast.success("Login successful!");
        // Store voter ID in localStorage for persistence
        localStorage.setItem('currentVoterId', voterData.id);
        navigate("/voter-dashboard");
      } else {
        // If not found in database, check the context (which might be from localStorage)
        const voter = voters.find(v => v.aadhaarNumber === values.aadhaarNumber);
        
        if (voter) {
          toast.success("Login successful!");
          localStorage.setItem('currentVoterId', voter.id);
          navigate("/voter-dashboard");
        } else {
          toast.error("Invalid Aadhaar number or voter not registered");
        }
      }
    } catch (error) {
      console.error('Login error:', error);
      toast.error("Login failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-secondary/30">
      <Header />
      
      <div className="container max-w-md mx-auto px-4 py-20">
        <Card className="shadow-lg">
          <CardHeader>
            <CardTitle className="text-2xl text-center">Voter Login</CardTitle>
            <CardDescription className="text-center">
              Enter your Aadhaar number to login
            </CardDescription>
          </CardHeader>
          
          <CardContent>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                <FormField
                  control={form.control}
                  name="aadhaarNumber"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Aadhaar Number</FormLabel>
                      <FormControl>
                        <Input 
                          placeholder="Enter your 12-digit Aadhaar number" 
                          {...field} 
                          type="text"
                          inputMode="numeric"
                          pattern="[0-9]*"
                          maxLength={12}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <Button 
                  type="submit" 
                  className="w-full" 
                  disabled={loading}
                >
                  {loading ? "Verifying..." : "Login"}
                </Button>
              </form>
            </Form>
          </CardContent>
          
          <CardFooter className="flex flex-col gap-2 items-center">
            <p className="text-sm text-muted-foreground">
              Your Aadhaar number must be registered by an admin to login
            </p>
            <div className="text-xs bg-muted p-2 rounded w-full">
              <p className="font-semibold">For testing:</p>
              <p>1. Go to Admin Dashboard → Manage Voters</p>
              <p>2. Add a voter with Aadhaar number</p>
              <p>3. Use that number to login here</p>
            </div>
          </CardFooter>
        </Card>
      </div>
    </div>
  );
};

export default VoterLogin;
