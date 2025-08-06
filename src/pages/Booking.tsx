import PageTransition from '@/components/animations/PageTransition';
import Footer from '@/components/layout/Footer';
import Navbar from '@/components/layout/Navbar';
import FadeIn from '@/components/animations/FadeIn';
import BookingForm from '@/components/booking/BookingForm';
import { Headset, MailOpen, MessageSquare, Phone } from 'lucide-react';

const Booking = () => {
  // Contact info - can be modified as needed
  const contactInfo = [
    {
      icon: <Phone className="w-5 h-5" />,
      title: 'Phone',
      details: '+966 51 388 971',
      description: 'Monday-Friday, 9am-5pm EST'
    },
    {
      icon: <MailOpen className="w-5 h-5" />,
      title: 'Email',
      details: 'info@techxlink.com',
      description: "We'll respond within 24 hours"
    },
    {
      icon: <MessageSquare className="w-5 h-5" />,
      title: 'Live Chat',
      details: 'Available on our website',
      description: 'Business hours, instant response'
    },
    {
      icon: <Headset className="w-5 h-5" />,
      title: 'Support',
      details: 'support@techxlink.com',
      description: 'Technical assistance & help'
    }
  ];

  // FAQ data - can be modified as needed
  const faqs = [
    {
      question: 'What happens during the consultation?',
      answer: "During the consultation, our automation experts will discuss your current business processes, challenges, and goals. We'll identify potential automation opportunities and outline how Tech Link can help you achieve your objectives. The call typically lasts 30 minutes and includes a high-level demonstration of our platform."
    },
    {
      question: 'Is the consultation really free?',
      answer: 'Yes, the initial consultation is completely free with no obligation. We believe in demonstrating the value we can provide before you make any commitments.'
    },
    {
      question: 'How long does implementation typically take?',
      answer: "Implementation timelines vary depending on the complexity of your automation needs. Simple workflows can be up and running within days, while more complex enterprise solutions might take several weeks. During your consultation, we'll provide a more specific timeline based on your requirements."
    },
    {
      question: 'Do I need technical knowledge to use Tech Link?',
      answer: 'No technical knowledge is required. Our platform is designed to be user-friendly with a visual interface that allows non-technical users to build and manage automations. Of course, if you have technical team members, they can take advantage of our advanced features and API capabilities.'
    },
    {
      question: 'Can Tech Link integrate with our existing systems?',
      answer: 'Yes, Tech Link integrates with over 1,000 applications and services. We also offer custom API development for specialized integrations. During your consultation, we can discuss your specific integration needs.'
    }
  ];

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
                  <h1 className="text-4xl md:text-5xl font-bold mb-6">Book a Consultation</h1>
                  <p className="text-xl text-slate-600 mb-8">
                    Schedule a free consultation with our experts. Select your preferred date and time.
                  </p>
                </FadeIn>
              </div>
            </div>
          </section>
          
          {/* Booking Form Section */}
          <section className="py-16 -mt-10">
            <div className="container-custom">
              <FadeIn direction="up">
                <BookingForm />
              </FadeIn>
            </div>
          </section>
          
          {/* Contact Info Section */}
          <section className="py-16 bg-white">
            <div className="container-custom">
              <FadeIn direction="up">
                <h2 className="text-3xl font-bold mb-12 text-center">Other Ways to Reach Us</h2>
              </FadeIn>
              
              <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 max-w-6xl mx-auto">
                {contactInfo.map((item, index) => (
                  <FadeIn key={index} delay={100 * index} direction="up">
                    <div className="glass p-6 rounded-xl text-center h-full flex flex-col justify-between">
                      <div className="w-12 h-12 bg-techlink-cyan/10 rounded-full flex items-center justify-center mx-auto mb-4 text-techlink-cyan">
                        {item.icon}
                      </div>
                      <div className="flex-grow">
                        <h3 className="text-lg font-semibold mb-2">{item.title}</h3>
                        <p className="text-techlink-cyan font-medium mb-1">{item.details}</p>
                        <p className="text-slate-500 text-sm">{item.description}</p>
                      </div>
                    </div>
                  </FadeIn>
                ))}
              </div>
            </div>
          </section>
          
          {/* FAQ Section */}
          <section className="py-16 bg-slate-50">
            <div className="container-custom">
              <FadeIn direction="up">
                <h2 className="text-3xl font-bold mb-12 text-center">Frequently Asked Questions</h2>
              </FadeIn>
              
              <div className="max-w-3xl mx-auto">
                {faqs.map((faq, index) => (
                  <FadeIn key={index} delay={100 * index} direction="up">
                    <div className="glass mb-4 rounded-xl overflow-hidden">
                      <details className="group">
                        <summary className="flex items-center justify-between px-6 py-4 cursor-pointer">
                          <h3 className="text-lg font-medium">{faq.question}</h3>
                          <svg 
                            className="w-5 h-5 transition-transform duration-300 group-open:rotate-180" 
                            fill="none" 
                            stroke="currentColor" 
                            viewBox="0 0 24 24"
                          >
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                          </svg>
                        </summary>
                        <div className="px-6 pb-4 pt-0">
                          <p className="text-slate-600">{faq.answer}</p>
                        </div>
                      </details>
                    </div>
                  </FadeIn>
                ))}
              </div>
            </div>
          </section>
          
          {/* CTA Section */}
          <section className="py-16 bg-gradient-to-r from-techlink-cyan to-techlink-blue text-white">
            <div className="container-custom">
              <div className="text-center max-w-3xl mx-auto">
                <FadeIn direction="up">
                  <h2 className="text-3xl md:text-4xl font-bold mb-6">
                    Not Ready for a Call Yet?
                  </h2>
                  <p className="text-white/90 text-lg mb-8">
                    Explore our webinars or services to learn more about what Tech Link can do for your business.
                  </p>
                  <div className="flex flex-col sm:flex-row justify-center space-y-4 sm:space-y-0 sm:space-x-4">
                    <a
                      href="/webinars"
                      className="px-6 py-3 bg-white text-techlink-blue rounded-lg hover:bg-white/90 transition-colors duration-300 font-medium"
                    >
                      Browse Webinars
                    </a>
                    <a
                      href="/services"
                      className="px-6 py-3 bg-transparent border border-white text-white rounded-lg hover:bg-white/10 transition-colors duration-300 font-medium"
                    >
                      Explore Services
                    </a>
                  </div>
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

export default Booking;
