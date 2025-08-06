
import { useState } from 'react';
import { toast } from 'sonner';
import { supabase } from "@/integrations/supabase/client";

interface FormData {
  [key: string]: string;
}

export const useSupabase = () => {
  const [isLoading, setIsLoading] = useState(false);

  // For webinar registrations
  const registerForWebinar = async (formData: FormData) => {
    setIsLoading(true);
    try {
      const { error } = await supabase
        .from('webinar_registrations')
        .insert({
          firstname: formData.firstName,
          lastname: formData.lastName,
          email: formData.email,
          company: formData.company || null,
          jobtitle: formData.jobTitle || null,
          webinarid: formData.webinarId,
          webinartitle: formData.webinarTitle,
          registrationdate: new Date().toISOString()
        });
      
      if (error) throw error;

      toast.success('Successfully registered for the webinar!');
      return { success: true };
    } catch (error) {
      console.error('Error registering for webinar:', error);
      toast.error('Failed to register for the webinar. Please try again.');
      return { success: false, error };
    } finally {
      setIsLoading(false);
    }
  };

  // For consultation bookings
  const bookConsultation = async ({
    firstName,
    lastName,
    email,
    phone,
    company,
    meetingType,
    preferredDate,
    projectDescription
  }: {
    firstName: string;
    lastName: string;
    email: string;
    phone: string;
    company: string;
    meetingType: string;
    preferredDate: string;
    projectDescription: string | null;
  }) => {
    setIsLoading(true);
    try {
      console.log('Booking consultation with data:', {
        firstName, lastName, email, company, meetingType, preferredDate
      });
      
      // Updated validation - lastName can be empty, but firstName, email, and preferredDate are required
      if (!firstName?.trim() || !email?.trim() || !preferredDate) {
        throw new Error("First name, email, and preferred date are required");
      }

      // Create booking data object
      const bookingData = {
        firstname: firstName.trim(),
        lastname: lastName?.trim() || '', // Allow empty lastname
        email: email.trim(),
        phone: phone?.trim() || null,
        company: company?.trim() || null,
        meetingtype: meetingType || 'Consultation',
        preferreddate: preferredDate,
        projectdescription: projectDescription?.trim() || null,
        requestdate: new Date().toISOString()
      };

      console.log('Submitting to Supabase with data:', bookingData);
      
      // Insert the booking
      const { data, error } = await supabase
        .from('consultation_bookings')
        .insert(bookingData)
        .select();
      
      if (error) {
        console.error('Error booking consultation:', error);
        toast.error('Failed to book consultation: ' + error.message);
        return { success: false, error };
      }
      
      console.log('Consultation booked successfully:', data);
      toast.success('Your consultation has been booked successfully!');
      return { success: true, data: data[0] };
    } catch (error: any) {
      console.error('Exception in bookConsultation:', error);
      toast.error('Failed to book consultation: ' + (error instanceof Error ? error.message : 'Unknown error'));
      return { success: false, error };
    } finally {
      setIsLoading(false);
    }
  };

  // For blog subscriptions
  const subscribeToBlog = async (email: string) => {
    setIsLoading(true);
    try {
      const { error } = await supabase
        .from('blog_subscriptions')
        .insert({ email });
      
      if (error) {
        if (error.code === '23505') { // Unique violation error code
          toast.info('You are already subscribed to our blog.');
          return { success: true };
        }
        throw error;
      }

      toast.success('Successfully subscribed to our blog!');
      return { success: true };
    } catch (error) {
      console.error('Error subscribing to blog:', error);
      toast.error('Failed to subscribe to the blog. Please try again.');
      return { success: false, error };
    } finally {
      setIsLoading(false);
    }
  };

  return {
    isLoading,
    registerForWebinar,
    bookConsultation,
    subscribeToBlog
  };
};
