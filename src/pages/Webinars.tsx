import React, { useState, useCallback, useMemo } from 'react';
import PageTransition from '@/components/animations/PageTransition';
import Footer from '@/components/layout/Footer';
import Navbar from '@/components/layout/Navbar';
import FadeIn from '@/components/animations/FadeIn';
import WebinarForm from '@/components/webinars/WebinarForm';
import WebinarCard from '@/components/webinars/WebinarCard';
import PastWebinarCard from '@/components/webinars/PastWebinarCard';
import { useWebinarData } from '@/hooks/useWebinarData';
import { Calendar, Clock, Users } from 'lucide-react';

const Webinars = () => {
  const [selectedWebinar, setSelectedWebinar] = useState<null | {
    id: string;
    title: string;
  }>(null);

  const { upcomingWebinars, pastWebinars } = useWebinarData();

  const handleRegister = useCallback((webinar: { id: string; title: string }) => {
    setSelectedWebinar(webinar);
  }, []);

  const handleBackToWebinars = useCallback(() => {
    setSelectedWebinar(null);
  }, []);

  const selectedWebinarDetails = useMemo(() => {
    if (!selectedWebinar) return null;
    return upcomingWebinars.find(w => w.id === selectedWebinar.id);
  }, [selectedWebinar, upcomingWebinars]);

  return (
    <PageTransition>
      <div className="min-h-screen flex flex-col">
        <Navbar />
        
        <main className="flex-grow pt-28">
          {/* Hero Section */}
          <section className="py-16 md:py-20 bg-gradient-to-r from-techlink-cyan/10 to-techlink-blue/10">
            <div className="container-custom">
              <div className="text-center max-w-3xl mx-auto">
                <FadeIn direction="up">
                  <h1 className="text-4xl md:text-5xl font-bold mb-6">Webinars & Events</h1>
                  <p className="text-xl text-slate-600 mb-8">
                    Join our automation experts for insightful discussions, demonstrations, and learning opportunities.
                  </p>
                </FadeIn>
              </div>
            </div>
          </section>
          
          {/* Selected Webinar Registration */}
          {selectedWebinar && selectedWebinarDetails && (
            <section className="py-12 bg-white">
              <div className="container-custom">
                <div className="flex justify-between items-center mb-8">
                  <button 
                    onClick={handleBackToWebinars}
                    className="text-slate-600 hover:text-techlink-cyan transition-colors duration-300 flex items-center"
                  >
                    <svg className="w-5 h-5 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                    </svg>
                    Back to all webinars
                  </button>
                </div>
                
                <div className="grid md:grid-cols-2 gap-8 items-start">
                  <div>
                    <FadeIn direction="up">
                      <h2 className="text-3xl font-bold mb-4">{selectedWebinar.title}</h2>
                      {/* Find the selected webinar details */}
                      {upcomingWebinars.filter(w => w.id === selectedWebinar.id).map(webinar => (
                        <div key={webinar.id}>
                          <div className="flex items-center text-slate-600 mb-4">
                            <Calendar className="w-5 h-5 mr-2 text-techlink-cyan" />
                            <span>{webinar.date}</span>
                            <Clock className="w-5 h-5 mx-2 text-techlink-cyan" />
                            <span>{webinar.time} ({webinar.duration})</span>
                          </div>
                          <div className="flex items-center text-slate-600 mb-6">
                            <Users className="w-5 h-5 mr-2 text-techlink-cyan" />
                            <span>{webinar.presenter}</span>
                          </div>
                          
                          <p className="text-slate-700 mb-6">{webinar.description}</p>
                          
                          <div className="flex flex-wrap gap-2 mb-6">
                            {webinar.tags.map(tag => (
                              <span key={tag} className="px-3 py-1 bg-techlink-cyan/10 text-techlink-cyan text-sm font-medium rounded-full">
                                {tag}
                              </span>
                            ))}
                          </div>
                          
                          <div className="text-sm text-slate-500 mb-8">
                            <div className="mb-1">• {webinar.attendees}</div>
                            <div>• Recording will be available for registrants</div>
                          </div>
                        </div>
                      ))}
                    </FadeIn>
                  </div>
                  
                  <div>
                    <FadeIn direction="up" delay={200}>
                      <WebinarForm 
                        webinarId={selectedWebinar.id} 
                        webinarTitle={selectedWebinar.title} 
                      />
                    </FadeIn>
                  </div>
                </div>
              </div>
            </section>
          )}
          
          {/* Upcoming Webinars */}
          {!selectedWebinar && (
            <section className="py-16 bg-white">
              <div className="container-custom">
                <FadeIn direction="up">
                  <h2 className="text-3xl font-bold mb-12 text-center">Upcoming Webinars</h2>
                </FadeIn>
                
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
                  {upcomingWebinars.map((webinar, index) => (
                    <FadeIn key={webinar.id} delay={100 * index} direction="up" className="h-full">
                      <WebinarCard webinar={webinar} onRegister={handleRegister} />
                    </FadeIn>
                  ))}
                </div>
              </div>
            </section>
          )}
          
          {/* Past Webinars */}
          {!selectedWebinar && (
            <section className="py-16 bg-slate-50">
              <div className="container-custom">
                <FadeIn direction="up">
                  <h2 className="text-3xl font-bold mb-12 text-center">Past Webinars</h2>
                </FadeIn>
                
                <div className="space-y-6">
                  {pastWebinars.map((webinar, index) => (
                    <FadeIn key={webinar.id} delay={100 * index} direction="up">
                      <PastWebinarCard webinar={webinar} />
                    </FadeIn>
                  ))}
                </div>
              </div>
            </section>
          )}
          
          {/* Host a Custom Webinar Section */}
          {!selectedWebinar && (
            <section className="py-16 bg-gradient-to-r from-techlink-cyan to-techlink-blue text-white">
              <div className="container-custom">
                <div className="text-center max-w-3xl mx-auto">
                  <FadeIn direction="up">
                    <h2 className="text-3xl md:text-4xl font-bold mb-6">
                      Need a Custom Webinar for Your Team?
                    </h2>
                    <p className="text-white/90 text-lg mb-8">
                      We offer private webinars tailored to your organization's specific needs and challenges.
                    </p>
                    <a
                      href="/booking"
                      className="inline-block px-6 py-3 bg-white text-techlink-blue rounded-lg hover:bg-white/90 transition-colors duration-300 font-medium"
                    >
                      Request a Private Webinar
                    </a>
                  </FadeIn>
                </div>
              </div>
            </section>
          )}
        </main>
        
        <Footer />
      </div>
    </PageTransition>
  );
};

export default Webinars;
