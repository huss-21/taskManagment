
import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import PageTransition from '@/components/animations/PageTransition';
import Footer from '@/components/layout/Footer';
import Navbar from '@/components/layout/Navbar';
import { Button } from '@/components/ui/button';
import FadeIn from '@/components/animations/FadeIn';
import { ArrowLeft, Calendar } from 'lucide-react';

interface Service {
  id: string;
  title: string;
  description: string;
  icon: string;
  features: string;
  videoUrl?: string;
}

const ServiceDetail = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [service, setService] = useState<Service | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchService = async () => {
      if (!id) return;
      
      try {
        setLoading(true);
        const { data, error } = await supabase
          .from('services')
          .select('*')
          .eq('id', id)
          .single();
        
        if (error) throw error;
        
        setService(data);
      } catch (err: any) {
        console.error('Error fetching service:', err);
        setError('Failed to load service details. Please try again later.');
      } finally {
        setLoading(false);
      }
    };

    fetchService();
  }, [id]);

  const handleBack = () => {
    navigate('/services');
  };

  // Format features into list
  const featuresList = service?.features 
    ? service.features.split('\n').filter(f => f.trim() !== '') 
    : [];

  return (
    <PageTransition>
      <div className="min-h-screen flex flex-col">
        <Navbar />
        
        <main className="flex-grow pt-28">
          {loading ? (
            <div className="container-custom flex justify-center py-20">
              <svg className="animate-spin h-10 w-10 text-techlink-cyan" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
            </div>
          ) : error ? (
            <div className="container-custom py-20 text-center">
              <p className="text-red-500 mb-4">{error}</p>
              <Button onClick={handleBack} variant="outline">
                <ArrowLeft className="mr-2 h-4 w-4" />
                Back to Services
              </Button>
            </div>
          ) : service ? (
            <>
              {/* Hero Section */}
              <section className="py-12 md:py-20 bg-gradient-to-r from-techlink-cyan/10 to-techlink-blue/10">
                <div className="container-custom">
                  <Button 
                    onClick={handleBack} 
                    variant="outline" 
                    className="mb-8"
                  >
                    <ArrowLeft className="mr-2 h-4 w-4" />
                    Back to Services
                  </Button>
                  
                  <FadeIn direction="up">
                    <div className="flex items-center gap-4 mb-4">
                      <div className="w-16 h-16 flex items-center justify-center rounded-full bg-techlink-cyan/10 text-techlink-cyan text-3xl">
                        {service.icon}
                      </div>
                      <h1 className="text-3xl md:text-4xl font-bold">{service.title}</h1>
                    </div>
                    
                    <p className="text-xl text-slate-600 max-w-3xl">
                      {service.description}
                    </p>
                  </FadeIn>
                </div>
              </section>
              
              {/* Video Section */}
              {service.videoUrl && (
                <section className="py-16 bg-white">
                  <div className="container-custom">
                    <FadeIn direction="up">
                      <h2 className="text-2xl font-bold mb-8">Service Overview</h2>
                      <div className="aspect-video bg-black rounded-xl overflow-hidden mb-8">
                        <video 
                          src={service.videoUrl} 
                          controls 
                          className="w-full h-full object-contain"
                          poster="/placeholder.svg"
                        >
                          Your browser does not support the video tag.
                        </video>
                      </div>
                    </FadeIn>
                  </div>
                </section>
              )}
              
              {/* Features Section */}
              <section className="py-16 bg-slate-50">
                <div className="container-custom">
                  <FadeIn direction="up">
                    <h2 className="text-2xl font-bold mb-8">Features & Benefits</h2>
                    
                    <div className="grid md:grid-cols-2 gap-8">
                      <div className="bg-white rounded-xl shadow-md p-6">
                        <h3 className="text-xl font-semibold mb-4">Key Features</h3>
                        <ul className="space-y-3">
                          {featuresList.map((feature, index) => (
                            <li key={index} className="flex items-start">
                              <span className="text-techlink-cyan mr-2 mt-1">•</span>
                              <span>{feature}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                      
                      <div className="bg-white rounded-xl shadow-md p-6">
                        <h3 className="text-xl font-semibold mb-4">Benefits</h3>
                        <ul className="space-y-3">
                          <li className="flex items-start">
                            <span className="text-techlink-cyan mr-2 mt-1">•</span>
                            <span>Increased efficiency and productivity</span>
                          </li>
                          <li className="flex items-start">
                            <span className="text-techlink-cyan mr-2 mt-1">•</span>
                            <span>Reduced operational costs</span>
                          </li>
                          <li className="flex items-start">
                            <span className="text-techlink-cyan mr-2 mt-1">•</span>
                            <span>Improved data accuracy and quality</span>
                          </li>
                          <li className="flex items-start">
                            <span className="text-techlink-cyan mr-2 mt-1">•</span>
                            <span>Enhanced customer experience</span>
                          </li>
                          <li className="flex items-start">
                            <span className="text-techlink-cyan mr-2 mt-1">•</span>
                            <span>Scalable solutions that grow with your business</span>
                          </li>
                        </ul>
                      </div>
                    </div>
                  </FadeIn>
                </div>
              </section>
              
              {/* CTA Section */}
              <section className="py-16 bg-techlink-cyan text-white">
                <div className="container-custom text-center">
                  <FadeIn direction="up">
                    <h2 className="text-3xl font-bold mb-6">Ready to Get Started?</h2>
                    <p className="text-white/90 text-lg mb-8 max-w-2xl mx-auto">
                      Schedule a consultation with our experts to discover how we can implement this solution for your business.
                    </p>
                    <Button 
                      variant="outline"
                      size="lg"
                      className="bg-white text-techlink-cyan hover:bg-white/90"
                      onClick={() => navigate('/booking')}
                    >
                      <Calendar className="mr-2 h-5 w-5" />
                      Book a Consultation
                    </Button>
                  </FadeIn>
                </div>
              </section>
            </>
          ) : (
            <div className="container-custom py-20 text-center">
              <p className="text-gray-500 mb-4">Service not found</p>
              <Button onClick={handleBack} variant="outline">
                <ArrowLeft className="mr-2 h-4 w-4" />
                Back to Services
              </Button>
            </div>
          )}
        </main>
        
        <Footer />
      </div>
    </PageTransition>
  );
};

export default ServiceDetail;
