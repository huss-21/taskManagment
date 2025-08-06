
import { useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

export interface ConsultationBooking {
  id: string;
  firstname: string;
  lastname: string;
  email: string;
  company: string | null;
  meetingtype: string;
  phone: string | null;
  preferreddate: string | null;
  projectdescription: string | null;
  requestdate: string;
}

export const useConsultationBookings = () => {
  const [isLoading, setIsLoading] = useState(false);

  const fetchConsultationBookings = async () => {
    setIsLoading(true);
    try {
      console.log('Fetching consultation bookings...');
      const { data, error } = await supabase
        .from('consultation_bookings')
        .select('*')
        .order('requestdate', { ascending: false });
      
      if (error) {
        console.error('Error fetching consultation bookings:', error);
        toast.error('Failed to fetch bookings');
        throw error;
      }
      
      console.log('Fetched consultation bookings:', data);
      return { data: data || [] };
    } catch (error: any) {
      console.error('Error fetching consultation bookings:', error);
      return { data: [] };
    } finally {
      setIsLoading(false);
    }
  };

  const updateConsultationBooking = async (id: string, bookingData: Partial<ConsultationBooking>) => {
    setIsLoading(true);
    try {
      console.log('Updating consultation booking', id, 'with data:', bookingData);
      const { data, error } = await supabase
        .from('consultation_bookings')
        .update(bookingData)
        .eq('id', id)
        .select();
      
      if (error) throw error;
      
      console.log('Consultation booking updated successfully:', data);
      toast.success('Booking updated successfully');
      return { success: true, data: data[0] };
    } catch (error: any) {
      console.error('Error updating consultation booking:', error);
      toast.error('Failed to update booking');
      return { success: false, error };
    } finally {
      setIsLoading(false);
    }
  };

  const deleteConsultationBooking = async (id: string) => {
    setIsLoading(true);
    try {
      console.log('Deleting consultation booking with ID:', id);
      const { error } = await supabase
        .from('consultation_bookings')
        .delete()
        .eq('id', id);
      
      if (error) throw error;
      
      console.log('Consultation booking deleted successfully');
      toast.success('Booking deleted successfully');
      return { success: true };
    } catch (error: any) {
      console.error('Error deleting consultation booking:', error);
      toast.error('Failed to delete booking');
      return { success: false, error };
    } finally {
      setIsLoading(false);
    }
  };

  return {
    isLoading,
    fetchConsultationBookings,
    updateConsultationBooking,
    deleteConsultationBooking
  };
};
