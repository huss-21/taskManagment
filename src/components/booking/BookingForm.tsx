
import { useState, useCallback, useMemo } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Calendar } from "@/components/ui/calendar"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import { CalendarIcon, Clock } from "lucide-react"
import { cn } from "@/lib/utils"
import { format } from "date-fns"
import * as z from "zod"
import { toast } from 'sonner';
import { useSupabase } from '@/hooks/useSupabase';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import CalendarIntegration from './CalendarIntegration';

// 🔗 WEBHOOK CONFIGURATION - Update this URL for future changes
const MAKE_WEBHOOK_URL = "https://hook.eu2.make.com/a1z3uw75yoc30be4svmnt6h1arc029xp";

const FormSchema = z.object({
  firstName: z.string().min(2, {
    message: "First name must be at least 2 characters.",
  }),
  lastName: z.string().optional(),
  email: z.string().email({
    message: "Please enter a valid email address.",
  }),
  phone: z.string().min(10, {
    message: "Please enter a valid phone number.",
  }),
  company: z.string().min(2, {
    message: "Please enter your company name.",
  }),
  date: z.date({
    required_error: "A date is required.",
  }),
  time: z.string({
    required_error: "A time is required.",
  }),
  message: z.string().optional(),
});

// Memoize time slots to prevent recreation on every render
const timeSlots = [
  "09:00 AM", "09:30 AM", "10:00 AM", "10:30 AM", 
  "11:00 AM", "11:30 AM", "12:00 PM", "12:30 PM",
  "01:00 PM", "01:30 PM", "02:00 PM", "02:30 PM", 
  "03:00 PM", "03:30 PM", "04:00 PM", "04:30 PM",
  "05:00 PM"
];

// Function to create a full datetime from a date and time string
const combineDateAndTime = (date: Date, timeStr: string): string => {
  try {
    // Parse the time string (e.g., "09:00 AM") to get hours and minutes
    const timeParts = timeStr.match(/(\d+):(\d+)\s?(AM|PM)/i);
    
    if (!timeParts) {
      console.error("Invalid time format:", timeStr);
      throw new Error("Invalid time format");
    }
    
    let hours = parseInt(timeParts[1], 10);
    const minutes = parseInt(timeParts[2], 10);
    const period = timeParts[3].toUpperCase();
    
    // Convert to 24-hour format
    if (period === "PM" && hours < 12) hours += 12;
    if (period === "AM" && hours === 12) hours = 0;
    
    // Create a new date with the same day but with the time components
    const result = new Date(date);
    result.setHours(hours, minutes, 0, 0);
    
    console.log('Combined date and time:', result.toISOString());
    return result.toISOString();
  } catch (error) {
    console.error("Error combining date and time:", error);
    return new Date().toISOString(); // Return current date as fallback
  }
};

// 🚀 WEBHOOK FUNCTION - Sends booking data to Make.com
const triggerWebhook = async (bookingData: any) => {
  try {
    console.log('🔗 Triggering Make.com webhook with booking data:', bookingData);
    
    const response = await fetch(MAKE_WEBHOOK_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      mode: "no-cors", // Handle CORS for external webhook
      body: JSON.stringify({
        ...bookingData,
        source: "Tech Link Consultation Form",
        timestamp: new Date().toISOString(),
        webhook_triggered: true
      }),
    });

    console.log('✅ Webhook triggered successfully');
    return { success: true };
  } catch (error) {
    console.error('❌ Error triggering webhook:', error);
    // Don't throw error - we don't want to break the booking process if webhook fails
    return { success: false, error };
  }
};

const BookingForm = () => {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [bookingSuccess, setBookingSuccess] = useState(false);
  const [consultationData, setConsultationData] = useState<any>(null);
  const { bookConsultation } = useSupabase();
  
  // Memoize form default values
  const defaultValues = useMemo(() => ({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    company: "",
    date: new Date(),
    time: "",
    message: "",
  }), []);
  
  const form = useForm<z.infer<typeof FormSchema>>({
    resolver: zodResolver(FormSchema),
    defaultValues,
  });

  // Memoize submit handler
  const onSubmit = useCallback(async (values: z.infer<typeof FormSchema>) => {
    // Prevent double submission
    if (isSubmitting) return;
    
    setIsSubmitting(true);
    console.log('Form values submitted:', values);
    
    try {
      // Combine date and time into a single timestamp
      const preferredDateTime = combineDateAndTime(values.date, values.time);
      
      const bookingData = {
        firstName: values.firstName,
        lastName: values.lastName || '',
        email: values.email,
        phone: values.phone,
        company: values.company,
        meetingType: "Consultation",
        preferredDate: preferredDateTime,
        projectDescription: values.message || null
      };
      
      console.log('Sending booking data to Supabase:', bookingData);
      
      // First, save to database
      const result = await bookConsultation(bookingData);
      
      if (result.success) {
        console.log('✅ Booking successful in database:', result);
        
        // 🎯 TRIGGER WEBHOOK - Send data to Make.com after successful database save
        await triggerWebhook({
          ...bookingData,
          bookingId: result.data?.id, // Include database ID if available
          formattedDate: format(values.date, "PPP"),
          formattedTime: values.time
        });
        
        // Store consultation data for calendar integration
        setConsultationData({
          firstName: values.firstName,
          lastName: values.lastName || '',
          email: values.email,
          company: values.company,
          date: values.date,
          time: values.time
        });
        
        setBookingSuccess(true);
        form.reset();
      } else {
        console.error('❌ Booking failed in database:', result.error);
        toast.error("Failed to book your consultation. Please try again.");
      }
    } catch (error) {
      console.error("❌ Error in booking consultation:", error);
      toast.error("Failed to book your consultation. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  }, [bookConsultation, form, isSubmitting]);

  // If booking was successful, show calendar integration
  if (bookingSuccess && consultationData) {
    return (
      <div className="max-w-md mx-auto">
        <div className="text-center mb-6">
          <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Booking Confirmed!</h2>
          <p className="text-gray-600">
            Thank you for booking a consultation with Tech Link. We'll send you a confirmation email shortly.
          </p>
        </div>

        <CalendarIntegration consultationData={consultationData} />

        <div className="mt-6 text-center">
          <Button
            onClick={() => {
              setBookingSuccess(false);
              setConsultationData(null);
            }}
            variant="outline"
            className="w-full"
          >
            Book Another Consultation
          </Button>
        </div>
      </div>
    );
  }
  
  return (
    <form onSubmit={form.handleSubmit(onSubmit)} className="max-w-md mx-auto">
      <div className="grid gap-4">
        <div className="grid gap-2">
          <Label htmlFor="firstName" className="form-label-glow">First Name</Label>
          <Input 
            id="firstName" 
            placeholder="Enter your first name" 
            className="form-field-hover"
            {...form.register("firstName")} 
          />
          {form.formState.errors.firstName && (
            <p className="text-red-500 text-sm">{form.formState.errors.firstName.message}</p>
          )}
        </div>
        
        <div className="grid gap-2">
          <Label htmlFor="lastName" className="form-label-glow">Last Name (Optional)</Label>
          <Input 
            id="lastName" 
            placeholder="Enter your last name" 
            className="form-field-hover"
            {...form.register("lastName")} 
          />
          {form.formState.errors.lastName && (
            <p className="text-red-500 text-sm">{form.formState.errors.lastName.message}</p>
          )}
        </div>
        
        <div className="grid gap-2">
          <Label htmlFor="email" className="form-label-glow">Email Address</Label>
          <Input
            id="email"
            placeholder="Enter your email"
            type="email"
            className="form-field-hover"
            {...form.register("email")}
          />
          {form.formState.errors.email && (
            <p className="text-red-500 text-sm">{form.formState.errors.email.message}</p>
          )}
        </div>
        
        <div className="grid gap-2">
          <Label htmlFor="phone" className="form-label-glow">Phone Number</Label>
          <Input
            id="phone"
            placeholder="Enter your phone number"
            type="tel"
            className="form-field-hover"
            {...form.register("phone")}
          />
          {form.formState.errors.phone && (
            <p className="text-red-500 text-sm">{form.formState.errors.phone.message}</p>
          )}
        </div>
        
        <div className="grid gap-2">
          <Label htmlFor="company" className="form-label-glow">Company</Label>
          <Input
            id="company"
            placeholder="Enter your company name"
            className="form-field-hover"
            {...form.register("company")}
          />
          {form.formState.errors.company && (
            <p className="text-red-500 text-sm">{form.formState.errors.company.message}</p>
          )}
        </div>
        
        <div className="grid gap-2">
          <Label className="form-label-glow">Preferred Date</Label>
          <Controller
            control={form.control}
            name="date"
            render={({ field }) => (
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant={"outline"}
                    className={cn(
                      "w-full justify-start text-left font-normal form-field-hover",
                      !field.value && "text-muted-foreground"
                    )}
                  >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {field.value ? (
                      format(field.value, "PPP")
                    ) : (
                      <span>Pick a date</span>
                    )}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar
                    mode="single"
                    selected={field.value}
                    onSelect={field.onChange}
                    disabled={(date) =>
                      date < new Date()
                    }
                    initialFocus
                    className="p-3 pointer-events-auto"
                  />
                </PopoverContent>
              </Popover>
            )}
          />
          {form.formState.errors.date && (
            <p className="text-red-500 text-sm">{form.formState.errors.date.message}</p>
          )}
        </div>
        
        <div className="grid gap-2">
          <Label className="form-label-glow">Preferred Time</Label>
          <Controller
            control={form.control}
            name="time"
            render={({ field }) => (
              <Select onValueChange={field.onChange} value={field.value}>
                <SelectTrigger className="w-full form-field-hover">
                  <SelectValue placeholder="Select a time">
                    {field.value ? field.value : <span className="flex items-center"><Clock className="mr-2 h-4 w-4" />Select a time</span>}
                  </SelectValue>
                </SelectTrigger>
                <SelectContent>
                  {timeSlots.map((time) => (
                    <SelectItem key={time} value={time}>
                      {time}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          />
          {form.formState.errors.time && (
            <p className="text-red-500 text-sm">{form.formState.errors.time.message}</p>
          )}
        </div>
        
        <div className="grid gap-2">
          <Label htmlFor="message" className="form-label-glow">Message (Optional)</Label>
          <Textarea
            id="message"
            placeholder="Enter your message"
            className="form-field-hover"
            {...form.register("message")}
          />
        </div>
      </div>
      
      <div className="mt-6">
        <Button 
          type="submit" 
          className="w-full bg-techlink-cyan text-white font-medium py-3 rounded-lg shadow-sm hover:bg-opacity-90 transition-colors"
          disabled={isSubmitting}
        >
          {isSubmitting ? "Submitting..." : "Book Your Call"}
        </Button>
      </div>
    </form>
  );
};

export default BookingForm;
