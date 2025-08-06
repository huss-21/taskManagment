
import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import ServiceCard from './ServiceCard';
import { toast } from 'sonner';

interface Service {
  id: string;
  title: string;
  description: string;
  icon: string;
  features: string;
  videourl?: string;
  categories?: string[];
}

const ServicesList = () => {
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchServices = async () => {
      try {
        setLoading(true);
        const { data, error } = await supabase
          .from('services')
          .select('*')
          .order('created_at', { ascending: false });
        
        if (error) throw error;
        
        console.log('Fetched services for display:', data);
        setServices(data || []);
      } catch (err: any) {
        console.error('Error fetching services:', err);
        setError('Failed to load services. Please try again later.');
      } finally {
        setLoading(false);
      }
    };

    fetchServices();

    // Set up real-time subscription
    const channel = supabase
      .channel('public:services')
      .on('postgres_changes', 
        { 
          event: '*', 
          schema: 'public', 
          table: 'services' 
        }, 
        (payload) => {
          console.log('Real-time update received:', payload);
          
          if (payload.eventType === 'INSERT') {
            console.log('New service added:', payload.new);
            setServices(prev => [payload.new as Service, ...prev]);
            toast.success('New service added!');
          } else if (payload.eventType === 'UPDATE') {
            console.log('Service updated:', payload.new);
            setServices(prev => 
              prev.map(service => 
                service.id === payload.new.id ? payload.new as Service : service
              )
            );
            toast.success('Service updated!');
          } else if (payload.eventType === 'DELETE') {
            console.log('Service deleted:', payload.old);
            setServices(prev => 
              prev.filter(service => service.id !== payload.old.id)
            );
            toast.success('Service removed!');
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  if (loading) {
    return (
      <div className="flex justify-center py-12">
        <svg className="animate-spin h-8 w-8 text-techlink-cyan" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
        </svg>
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-12">
        <p className="text-red-500">{error}</p>
      </div>
    );
  }

  if (services.length === 0) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500">No services available at the moment.</p>
      </div>
    );
  }

  return (
    <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
      {services.map((service) => (
        <ServiceCard 
          key={service.id}
          id={service.id}
          title={service.title}
          description={service.description}
          icon={service.icon}
          features={service.features}
          videoUrl={service.videourl}
        />
      ))}
    </div>
  );
};

export default ServicesList;
