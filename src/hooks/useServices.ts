
import { useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

interface Service {
  id?: string;
  title: string;
  description: string;
  icon: string;
  features: string;
  videourl?: string;
  categories?: string[];
  created_at?: string;
}

export const useServices = () => {
  const [isLoading, setIsLoading] = useState(false);

  const fetchServices = async () => {
    setIsLoading(true);
    try {
      const { data, error } = await supabase
        .from('services')
        .select('*')
        .order('created_at', { ascending: false });
      
      if (error) throw error;
      
      console.log('Fetched services:', data);
      return { data, error: null };
    } catch (error: any) {
      console.error('Error fetching services:', error);
      return { data: null, error };
    } finally {
      setIsLoading(false);
    }
  };

  const addService = async (serviceData: Omit<Service, 'id' | 'created_at'>) => {
    setIsLoading(true);
    try {
      // Make sure categories is an array of strings, not ids
      const categories = Array.isArray(serviceData.categories) 
        ? serviceData.categories 
        : ['All services'];
      
      // Ensure "All services" is always included
      if (!categories.includes('All services')) {
        categories.push('All services');
      }
      
      const dataToInsert = {
        ...serviceData,
        categories
      };
      
      console.log('Adding service with data:', dataToInsert);
      
      // Use public access without authentication or role requirements
      const { data, error } = await supabase
        .from('services')
        .insert([dataToInsert])
        .select();
      
      if (error) throw error;
      
      console.log('Service added successfully:', data);
      toast.success('Service added successfully');
      return { success: true, data: data[0] };
    } catch (error: any) {
      console.error('Error adding service:', error);
      toast.error('Failed to add service: ' + error.message);
      return { success: false, error };
    } finally {
      setIsLoading(false);
    }
  };

  const updateService = async (id: string, serviceData: Partial<Service>) => {
    setIsLoading(true);
    try {
      // If categories are being updated, ensure "All services" is always included
      if (serviceData.categories) {
        if (!serviceData.categories.includes('All services')) {
          serviceData.categories = [...serviceData.categories, 'All services'];
        }
      }
      
      console.log('Updating service', id, 'with data:', serviceData);
      const { data, error } = await supabase
        .from('services')
        .update(serviceData)
        .eq('id', id)
        .select();
      
      if (error) throw error;
      
      console.log('Service updated successfully:', data);
      toast.success('Service updated successfully');
      return { success: true, data: data[0] };
    } catch (error: any) {
      console.error('Error updating service:', error);
      toast.error('Failed to update service: ' + error.message);
      return { success: false, error };
    } finally {
      setIsLoading(false);
    }
  };

  const deleteService = async (id: string) => {
    setIsLoading(true);
    try {
      console.log('Deleting service with ID:', id);
      const { error } = await supabase
        .from('services')
        .delete()
        .eq('id', id);
      
      if (error) throw error;
      
      console.log('Service deleted successfully');
      toast.success('Service deleted successfully');
      return { success: true };
    } catch (error: any) {
      console.error('Error deleting service:', error);
      toast.error('Failed to delete service: ' + error.message);
      return { success: false, error };
    } finally {
      setIsLoading(false);
    }
  };

  return {
    isLoading,
    fetchServices,
    addService,
    updateService,
    deleteService
  };
};
