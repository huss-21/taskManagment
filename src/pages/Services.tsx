import { useState, useEffect } from 'react';
import PageTransition from '@/components/animations/PageTransition';
import Footer from '@/components/layout/Footer';
import Navbar from '@/components/layout/Navbar';
import CustomButton from '@/components/ui/CustomButton';
import FadeIn from '@/components/animations/FadeIn';
import { ArrowRight, Play } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import ServicesList from '@/components/services/ServicesList';

interface Service {
  id: string;
  title: string;
  description: string;
  icon: string;
  features: string;
  videourl?: string;
  categories?: string[];
  created_at?: string;
}

const Services = () => {
  const [activeCategory, setActiveCategory] = useState('all');
  const [selectedService, setSelectedService] = useState<string | null>(null);
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedServiceData, setSelectedServiceData] = useState<Service | null>(null);
  
  const categories = [
    { id: 'all', name: 'All Services' },
    { id: 'workflow', name: 'Workflow Automation' },
    { id: 'ai', name: 'AI Solutions' },
    { id: 'integration', name: 'Integrations' },
    { id: 'custom', name: 'Custom Development' }
  ];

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
      } finally {
        setLoading(false);
      }
    };

    fetchServices();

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
          } else if (payload.eventType === 'UPDATE') {
            console.log('Service updated:', payload.new);
            setServices(prev => 
              prev.map(service => 
                service.id === payload.new.id ? payload.new as Service : service
              )
            );
            if (selectedService === payload.new.id) {
              setSelectedServiceData(payload.new as Service);
            }
          } else if (payload.eventType === 'DELETE') {
            console.log('Service deleted:', payload.old);
            setServices(prev => 
              prev.filter(service => service.id !== payload.old.id)
            );
            if (selectedService === payload.old.id) {
              setSelectedService(null);
              setSelectedServiceData(null);
            }
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [selectedService]);

  useEffect(() => {
    if (selectedService) {
      const service = services.find(s => s.id === selectedService);
      setSelectedServiceData(service || null);
    } else {
      setSelectedServiceData(null);
    }
  }, [selectedService, services]);

  const parseFeatures = (featuresString: string) => {
    return featuresString.split('\n').filter(feature => feature.trim() !== '');
  };

  // Fix the filtering logic
  const filteredServices = activeCategory === 'all' 
    ? services 
    : services.filter(service => {
        if (!service.categories || service.categories.length === 0) return false;
        
        // Map category IDs to labels for comparison
        const categoryMap: { [key: string]: string } = {
          'workflow': 'Workflow Automation',
          'ai': 'AI Solution',
          'integration': 'Integration',
          'custom': 'Custom Development'
        };
        
        const targetCategory = categoryMap[activeCategory];
        return service.categories.includes(targetCategory);
      });

  console.log('Active category:', activeCategory);
  console.log('Filtered services:', filteredServices);
  console.log('All services:', services);

  return (
    <PageTransition>
      <div className="min-h-screen flex flex-col">
        <Navbar />
        
        <main className="flex-grow pt-28">
          <section className="py-16 md:py-20 bg-gradient-to-r from-techlink-cyan/10 to-techlink-blue/10">
            <div className="container-custom">
              <div className="text-center max-w-3xl mx-auto">
                <FadeIn direction="up">
                  <h1 className="text-4xl md:text-5xl font-bold mb-6">Our Services</h1>
                  <p className="text-xl text-slate-600 mb-8">
                    Comprehensive automation solutions powered by cutting-edge AI to streamline your business operations and boost productivity.
                  </p>
                </FadeIn>
              </div>
            </div>
          </section>
          
          {selectedServiceData && (
            <section className="py-16 bg-slate-900">
              <div className="container-custom">
                <div className="max-w-4xl mx-auto">
                  <FadeIn direction="up">
                    <h2 className="text-3xl text-white font-bold mb-6">{selectedServiceData.title}</h2>
                    <p className="text-white/80 mb-8">
                      {selectedServiceData.description}
                    </p>
                    
                    <div className="aspect-video bg-black rounded-xl overflow-hidden relative mb-8">
                      {selectedServiceData.videourl ? (
                        <video 
                          src={selectedServiceData.videourl} 
                          controls 
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-techlink-cyan/20 to-techlink-blue/20">
                          <div className="w-20 h-20 rounded-full bg-white/90 flex items-center justify-center cursor-pointer hover:bg-white transition-colors">
                            <Play className="w-8 h-8 text-techlink-cyan ml-1" />
                          </div>
                        </div>
                      )}
                    </div>
                    
                    <div className="flex justify-between">
                      <CustomButton 
                        onClick={() => setSelectedService(null)} 
                        variant="outline" 
                        className="border-white/20 text-white hover:bg-white/10"
                      >
                        Back to Services
                      </CustomButton>
                      
                      <CustomButton 
                        to="/booking" 
                        className="bg-techlink-cyan text-white"
                        rightIcon={<ArrowRight size={16} />}
                      >
                        Book a Consultation
                      </CustomButton>
                    </div>
                  </FadeIn>
                </div>
              </div>
            </section>
          )}
          
          <section className={`py-16 ${selectedService ? 'hidden' : 'block'}`}>
            <div className="container-custom">
              <div className="flex flex-wrap justify-center gap-2 mb-12">
                {categories.map(category => (
                  <button
                    key={category.id}
                    className={`px-4 py-2 rounded-full text-sm font-medium transition-all duration-300 ${
                      activeCategory === category.id
                        ? 'bg-techlink-cyan text-white shadow-md'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                    onClick={() => setActiveCategory(category.id)}
                  >
                    {category.name}
                  </button>
                ))}
              </div>
              
              {loading ? (
                <div className="flex justify-center py-12">
                  <svg className="animate-spin h-8 w-8 text-techlink-cyan" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                </div>
              ) : services.length === 0 ? (
                <div className="text-center py-12">
                  <p className="text-gray-500">No services available at the moment.</p>
                </div>
              ) : filteredServices.length === 0 ? (
                <div className="text-center py-12">
                  <p className="text-gray-500">No services found for the selected category.</p>
                </div>
              ) : (
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
                  {filteredServices.map((service, index) => (
                    <FadeIn key={service.id} delay={100 * index} direction="up" className="h-full">
                      <div className="glass rounded-xl p-6 h-full flex flex-col">
                        <div className="mb-5 p-3 rounded-lg inline-block bg-techlink-cyan/10 text-techlink-cyan">
                          <span className="text-2xl">{service.icon}</span>
                        </div>
                        <h3 className="text-xl font-semibold mb-3">{service.title}</h3>
                        <p className="text-slate-600 mb-6">{service.description}</p>
                        
                        <div className="mt-auto">
                          <h4 className="font-semibold text-sm uppercase tracking-wider text-slate-500 mb-3">Features</h4>
                          <ul className="space-y-2 mb-6">
                            {parseFeatures(service.features).slice(0, 3).map((feature, i) => (
                              <li key={i} className="flex items-center text-sm">
                                <span className="w-1.5 h-1.5 bg-techlink-cyan rounded-full mr-2"></span>
                                {feature}
                              </li>
                            ))}
                          </ul>
                          <CustomButton 
                            onClick={() => setSelectedService(service.id)} 
                            variant="outline" 
                            className="w-full" 
                            rightIcon={<ArrowRight size={16} />}
                          >
                            Learn More
                          </CustomButton>
                        </div>
                      </div>
                    </FadeIn>
                  ))}
                </div>
              )}
            </div>
          </section>
          
          {!selectedService && (
            <section className="py-20 bg-slate-50">
              <div className="container-custom">
                <div className="text-center max-w-3xl mx-auto mb-16">
                  <FadeIn direction="up">
                    <h2 className="text-3xl md:text-4xl font-bold mb-6">Our Approach</h2>
                    <p className="text-xl text-slate-600">
                      We follow a proven methodology to deliver successful automation solutions
                    </p>
                  </FadeIn>
                </div>
                
                <div className="relative">
                  <div className="hidden lg:block absolute left-1/2 top-0 bottom-0 w-0.5 bg-slate-200 -translate-x-1/2"></div>
                  
                  <div className="space-y-16">
                    <div className="relative">
                      <FadeIn direction="up">
                        <div className="lg:w-1/2 lg:pr-16 lg:ml-auto">
                          <div className="relative z-10">
                            <div className="hidden lg:flex absolute top-0 -left-20 items-center justify-center w-10 h-10 rounded-full bg-techlink-cyan text-white font-bold">1</div>
                            <div className="lg:hidden flex items-center mb-4">
                              <div className="flex items-center justify-center w-10 h-10 rounded-full bg-techlink-cyan text-white font-bold mr-4">1</div>
                              <h3 className="text-2xl font-semibold">Discovery</h3>
                            </div>
                            <div className="glass rounded-xl p-6">
                              <h3 className="hidden lg:block text-2xl font-semibold mb-4">Discovery</h3>
                              <p className="text-slate-600 mb-4">
                                We begin by understanding your business processes, challenges, and objectives through in-depth consultations.
                              </p>
                              <ul className="space-y-2">
                                <li className="flex items-start">
                                  <span className="text-techlink-cyan mr-2">•</span>
                                  <span>Process analysis and mapping</span>
                                </li>
                                <li className="flex items-start">
                                  <span className="text-techlink-cyan mr-2">•</span>
                                  <span>Identifying automation opportunities</span>
                                </li>
                                <li className="flex items-start">
                                  <span className="text-techlink-cyan mr-2">•</span>
                                  <span>Defining success metrics</span>
                                </li>
                              </ul>
                            </div>
                          </div>
                        </div>
                      </FadeIn>
                    </div>
                    
                    <div className="relative">
                      <FadeIn direction="up">
                        <div className="lg:w-1/2 lg:pl-16">
                          <div className="relative z-10">
                            <div className="hidden lg:flex absolute top-0 -right-20 items-center justify-center w-10 h-10 rounded-full bg-techlink-cyan text-white font-bold">2</div>
                            <div className="lg:hidden flex items-center mb-4">
                              <div className="flex items-center justify-center w-10 h-10 rounded-full bg-techlink-cyan text-white font-bold mr-4">2</div>
                              <h3 className="text-2xl font-semibold">Design</h3>
                            </div>
                            <div className="glass rounded-xl p-6">
                              <h3 className="hidden lg:block text-2xl font-semibold mb-4">Design</h3>
                              <p className="text-slate-600 mb-4">
                                Our experts create a comprehensive automation blueprint tailored to your specific needs.
                              </p>
                              <ul className="space-y-2">
                                <li className="flex items-start">
                                  <span className="text-techlink-cyan mr-2">•</span>
                                  <span>Workflow architecture</span>
                                </li>
                                <li className="flex items-start">
                                  <span className="text-techlink-cyan mr-2">•</span>
                                  <span>Integration planning</span>
                                </li>
                                <li className="flex items-start">
                                  <span className="text-techlink-cyan mr-2">•</span>
                                  <span>AI model selection</span>
                                </li>
                              </ul>
                            </div>
                          </div>
                        </div>
                      </FadeIn>
                    </div>
                    
                    <div className="relative">
                      <FadeIn direction="up">
                        <div className="lg:w-1/2 lg:pr-16 lg:ml-auto">
                          <div className="relative z-10">
                            <div className="hidden lg:flex absolute top-0 -left-20 items-center justify-center w-10 h-10 rounded-full bg-techlink-cyan text-white font-bold">3</div>
                            <div className="lg:hidden flex items-center mb-4">
                              <div className="flex items-center justify-center w-10 h-10 rounded-full bg-techlink-cyan text-white font-bold mr-4">3</div>
                              <h3 className="text-2xl font-semibold">Development</h3>
                            </div>
                            <div className="glass rounded-xl p-6">
                              <h3 className="hidden lg:block text-2xl font-semibold mb-4">Development</h3>
                              <p className="text-slate-600 mb-4">
                                We build your automation solution using our proven platform and custom components as needed.
                              </p>
                              <ul className="space-y-2">
                                <li className="flex items-start">
                                  <span className="text-techlink-cyan mr-2">•</span>
                                  <span>Agile implementation</span>
                                </li>
                                <li className="flex items-start">
                                  <span className="text-techlink-cyan mr-2">•</span>
                                  <span>Regular progress updates</span>
                                </li>
                                <li className="flex items-start">
                                  <span className="text-techlink-cyan mr-2">•</span>
                                  <span>Continuous testing</span>
                                </li>
                              </ul>
                            </div>
                          </div>
                        </div>
                      </FadeIn>
                    </div>
                    
                    <div className="relative">
                      <FadeIn direction="up">
                        <div className="lg:w-1/2 lg:pl-16">
                          <div className="relative z-10">
                            <div className="hidden lg:flex absolute top-0 -right-20 items-center justify-center w-10 h-10 rounded-full bg-techlink-cyan text-white font-bold">4</div>
                            <div className="lg:hidden flex items-center mb-4">
                              <div className="flex items-center justify-center w-10 h-10 rounded-full bg-techlink-cyan text-white font-bold mr-4">4</div>
                              <h3 className="text-2xl font-semibold">Deployment & Support</h3>
                            </div>
                            <div className="glass rounded-xl p-6">
                              <h3 className="hidden lg:block text-2xl font-semibold mb-4">Deployment & Support</h3>
                              <p className="text-slate-600 mb-4">
                                We ensure smooth implementation and provide ongoing support and optimization.
                              </p>
                              <ul className="space-y-2">
                                <li className="flex items-start">
                                  <span className="text-techlink-cyan mr-2">•</span>
                                  <span>Seamless integration</span>
                                </li>
                                <li className="flex items-start">
                                  <span className="text-techlink-cyan mr-2">•</span>
                                  <span>Team training</span>
                                </li>
                                <li className="flex items-start">
                                  <span className="text-techlink-cyan mr-2">•</span>
                                  <span>Ongoing optimization</span>
                                </li>
                                <li className="flex items-start">
                                  <span className="text-techlink-cyan mr-2">•</span>
                                  <span>24/7 support</span>
                                </li>
                              </ul>
                            </div>
                          </div>
                        </div>
                      </FadeIn>
                    </div>
                  </div>
                </div>
              </div>
            </section>
          )}
          
          {!selectedService && (
            <section className="py-20">
              <div className="container-custom">
                <div className="text-center max-w-3xl mx-auto mb-16">
                  <FadeIn direction="up">
                    <h2 className="text-3xl md:text-4xl font-bold mb-6">Industries We Serve</h2>
                    <p className="text-xl text-slate-600">
                      Our solutions are tailored to meet the unique needs of various industries
                    </p>
                  </FadeIn>
                </div>
                
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
                  {/* Updated industry cards with equal heights using h-full and flex flex-col */}
                  <FadeIn delay={100} direction="up">
                    <div className="glass rounded-xl p-6 text-center h-full flex flex-col">
                      <div className="w-16 h-16 bg-techlink-cyan/10 rounded-full flex items-center justify-center mx-auto mb-4">
                        <span className="text-3xl text-techlink-cyan">🏥</span>
                      </div>
                      <h3 className="text-xl font-semibold mb-2">Healthcare Logistics</h3>
                      <p className="text-slate-600 flex-grow">
                        Optimizing supply chain for medical facilities, enhancing patient care through efficient resource management.
                      </p>
                    </div>
                  </FadeIn>
                  
                  <FadeIn delay={200} direction="up">
                    <div className="glass rounded-xl p-6 text-center h-full flex flex-col">
                      <div className="w-16 h-16 bg-techlink-cyan/10 rounded-full flex items-center justify-center mx-auto mb-4">
                        <span className="text-3xl text-techlink-cyan">🏨</span>
                      </div>
                      <h3 className="text-xl font-semibold mb-2">Hospitality</h3>
                      <p className="text-slate-600 flex-grow">
                        Streamlining guest services, optimizing bookings and improving operational efficiency across hotels and resorts.
                      </p>
                    </div>
                  </FadeIn>
                  
                  <FadeIn delay={300} direction="up">
                    <div className="glass rounded-xl p-6 text-center h-full flex flex-col">
                      <div className="w-16 h-16 bg-techlink-cyan/10 rounded-full flex items-center justify-center mx-auto mb-4">
                        <span className="text-3xl text-techlink-cyan">🛒</span>
                      </div>
                      <h3 className="text-xl font-semibold mb-2">E-Commerce</h3>
                      <p className="text-slate-600 flex-grow">
                        Automating inventory management, enhancing customer service, and streamlining order processing workflows.
                      </p>
                    </div>
                  </FadeIn>
                  
                  <FadeIn delay={400} direction="up">
                    <div className="glass rounded-xl p-6 text-center h-full flex flex-col">
                      <div className="w-16 h-16 bg-techlink-cyan/10 rounded-full flex items-center justify-center mx-auto mb-4">
                        <span className="text-3xl text-techlink-cyan">🚚</span>
                      </div>
                      <h3 className="text-xl font-semibold mb-2">Transportation</h3>
                      <p className="text-slate-600 flex-grow">
                        Optimizing fleet management, route planning and logistics operations for improved efficiency and cost reduction.
                      </p>
                    </div>
                  </FadeIn>
                  
                  <FadeIn delay={500} direction="up">
                    <div className="glass rounded-xl p-6 text-center h-full flex flex-col">
                      <div className="w-16 h-16 bg-techlink-cyan/10 rounded-full flex items-center justify-center mx-auto mb-4">
                        <span className="text-3xl text-techlink-cyan">🍽️</span>
                      </div>
                      <h3 className="text-xl font-semibold mb-2">Food & Beverage</h3>
                      <p className="text-slate-600 flex-grow">
                        Streamlining supply chain, inventory management, and order processing for restaurants and food service providers.
                      </p>
                    </div>
                  </FadeIn>
                  
                  <FadeIn delay={600} direction="up">
                    <div className="glass rounded-xl p-6 text-center h-full flex flex-col">
                      <div className="w-16 h-16 bg-techlink-cyan/10 rounded-full flex items-center justify-center mx-auto mb-4">
                        <span className="text-3xl text-techlink-cyan">🏢</span>
                      </div>
                      <h3 className="text-xl font-semibold mb-2">Real Estate</h3>
                      <p className="text-slate-600 flex-grow">
                        Automating property management, client communications, and document processing for real estate professionals.
                      </p>
                    </div>
                  </FadeIn>
                  
                  <FadeIn delay={700} direction="up">
                    <div className="glass rounded-xl p-6 text-center h-full flex flex-col">
                      <div className="w-16 h-16 bg-techlink-cyan/10 rounded-full flex items-center justify-center mx-auto mb-4">
                        <span className="text-3xl text-techlink-cyan">🏛️</span>
                      </div>
                      <h3 className="text-xl font-semibold mb-2">Government</h3>
                      <p className="text-slate-600 flex-grow">
                        Enhancing citizen services, streamlining administrative processes, and improving internal workflows for public agencies.
                      </p>
                    </div>
                  </FadeIn>
                </div>
              </div>
            </section>
          )}
          
          <section className="py-20 bg-gradient-to-r from-techlink-cyan to-techlink-blue text-white">
            <div className="container-custom">
              <div className="text-center max-w-3xl mx-auto">
                <FadeIn direction="up">
                  <h2 className="text-3xl md:text-4xl font-bold mb-6">
                    Ready to Transform Your Business?
                  </h2>
                  <p className="text-white/90 text-lg mb-8">
                    Schedule a consultation with our experts to discover how Tech Link can help you achieve your automation goals.
                  </p>
                  <CustomButton 
                    to="/booking" 
                    className="bg-white text-techlink-blue hover:bg-white/90" 
                    size="lg"
                  >
                    Book a Free Consultation
                  </CustomButton>
                </FadeIn>
              </div>
            </div>
          </section>
        </main>
        
        <Footer />
      </div>
    </PageTransition>
  );
};

export default Services;
