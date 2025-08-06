
import PageTransition from '@/components/animations/PageTransition';
import FeatureSection from '@/components/home/FeatureSection';
import Hero from '@/components/home/Hero';
import Footer from '@/components/layout/Footer';
import Navbar from '@/components/layout/Navbar';
import CustomButton from '@/components/ui/CustomButton';
import FadeIn from '@/components/animations/FadeIn';
import OptimizedImage from '@/components/performance/OptimizedImage';
import { ArrowRight, Check } from 'lucide-react';
import { memo, useMemo } from 'react';

// Memoized testimonial component for better performance
const TestimonialCard = memo(({ testimonial, index }: { testimonial: any; index: number }) => (
  <FadeIn delay={100 * index} direction="up">
    <div className="glass p-6 rounded-xl h-full flex flex-col contain-layout">
      <div className="flex-1">
        <svg className="h-8 w-8 text-techlink-cyan mb-4" fill="currentColor" viewBox="0 0 24 24">
          <path d="M14.017 21v-7.391c0-5.704 3.731-9.57 8.983-10.609l.995 2.151c-2.432.917-3.995 3.638-3.995 5.849h4v10h-9.983zm-14.017 0v-7.391c0-5.704 3.748-9.57 9-10.609l.996 2.151c-2.433.917-3.996 3.638-3.996 5.849h3.983v10h-9.983z" />
        </svg>
        <p className="text-slate-700 mb-6">{testimonial.quote}</p>
      </div>
      <div>
        <p className="font-semibold">{testimonial.author}</p>
        <p className="text-sm text-slate-500">{testimonial.title}</p>
      </div>
    </div>
  </FadeIn>
));

TestimonialCard.displayName = 'TestimonialCard';

// Memoized pricing card component
const PricingCard = memo(({ plan, index }: { plan: any; index: number }) => (
  <FadeIn delay={100 * index} direction="up">
    <div className={`rounded-xl overflow-hidden h-full flex flex-col contain-layout ${
      plan.popular ? 'ring-2 ring-techlink-cyan relative shadow-xl bg-white' : 'border border-slate-200 bg-white'
    }`}>
      {plan.popular && (
        <div className="absolute top-0 right-0">
          <div className="bg-techlink-cyan text-white text-xs font-bold px-3 py-1 rounded-bl-lg">
            MOST POPULAR
          </div>
        </div>
      )}
      
      <div className="p-6 md:p-8">
        <h3 className="text-xl font-semibold mb-2">{plan.name}</h3>
        <div className="flex items-baseline mb-4">
          <span className="text-4xl font-bold">{plan.price}</span>
          <span className="text-slate-500 ml-1">{plan.period}</span>
        </div>
        <p className="text-slate-600 mb-6">{plan.description}</p>
        
        <div className="border-t border-slate-200 pt-6 mb-6">
          <ul className="space-y-3">
            {plan.features.map((feature: string, i: number) => (
              <li key={i} className="flex items-start">
                <Check className="w-5 h-5 text-techlink-cyan shrink-0 mr-2" />
                <span className="text-slate-700">{feature}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
      
      <div className="mt-auto p-6 md:p-8 pt-0">
        <CustomButton to="/booking" variant={plan.popular ? 'primary' : 'outline'} className="w-full">
          {plan.cta}
        </CustomButton>
      </div>
    </div>
  </FadeIn>
));

PricingCard.displayName = 'PricingCard';

const Index = memo(() => {
  // Memoize testimonials data to prevent re-creation
  const testimonials = useMemo(() => [
    {
      quote: "Tech Link transformed our business operations. We're saving 20+ hours per week with their automation solutions.",
      author: "Sarah Chen",
      title: "Director of Operations, Acme Inc."
    },
    {
      quote: "The AI-powered workflows have reduced our error rates by 95% while increasing throughput by 3x.",
      author: "Michael Rodriguez",
      title: "CTO, TechSolutions"
    },
    {
      quote: "Implementation was remarkably fast. We were up and running with complex automations in just days.",
      author: "Jennifer Park",
      title: "VP of Product, Innovate AI"
    }
  ], []);

  // Memoize pricing plans data
  const pricingPlans = useMemo(() => [
    {
      name: "Starter",
      price: "$49",
      period: "/month",
      description: "Perfect for small teams just getting started with automation.",
      features: [
        "10 automated workflows",
        "Standard AI capabilities",
        "Email support",
        "Basic analytics",
        "2 team members"
      ],
      cta: "Get Started",
      popular: false
    },
    {
      name: "Professional",
      price: "$99",
      period: "/month",
      description: "Ideal for growing teams with advanced automation needs.",
      features: [
        "Unlimited workflows",
        "Advanced AI capabilities",
        "Priority support",
        "Detailed analytics & reporting",
        "10 team members",
        "Workflow templates"
      ],
      cta: "Get Started",
      popular: true
    },
    {
      name: "Enterprise",
      price: "Custom",
      period: "",
      description: "For organizations requiring comprehensive solutions and support.",
      features: [
        "Everything in Professional",
        "Custom integrations",
        "Dedicated success manager",
        "Enterprise security features",
        "Unlimited team members",
        "99.9% uptime SLA"
      ],
      cta: "Contact Sales",
      popular: false
    }
  ], []);

  return (
    <PageTransition>
      <div className="min-h-screen flex flex-col">
        <Navbar />
        
        <main className="flex-grow">
          {/* Hero Section */}
          <Hero />
          
          {/* Features Section */}
          <FeatureSection />
          
          {/* How It Works Section */}
          <section className="py-20 bg-slate-50 contain-layout">
            <div className="container-custom">
              <FadeIn direction="up">
                <h2 className="section-title">How Tech Link Works</h2>
                <p className="section-subtitle">
                  Our simple 3-step process makes automation accessible to everyone
                </p>
              </FadeIn>
              
              <div className="grid md:grid-cols-3 gap-8 lg:gap-12 mt-16">
                <FadeIn delay={100} direction="up">
                  <div className="relative contain-layout">
                    <div className="mb-6 w-14 h-14 bg-techlink-cyan/10 rounded-full flex items-center justify-center text-2xl font-bold text-techlink-cyan">1</div>
                    <h3 className="text-xl font-semibold mb-3">Connect Your Tools</h3>
                    <p className="text-slate-600">
                      Easily integrate your existing software and services with our no-code connectors.
                    </p>
                    <div className="hidden md:block absolute -right-6 top-8 z-10">
                      <svg width="40" height="12" xmlns="http://www.w3.org/2000/svg">
                        <path d="M40 6L30 0v4H0v4h30v4z" fill="#CBD5E1" />
                      </svg>
                    </div>
                  </div>
                </FadeIn>
                
                <FadeIn delay={300} direction="up">
                  <div className="relative contain-layout">
                    <div className="mb-6 w-14 h-14 bg-techlink-cyan/10 rounded-full flex items-center justify-center text-2xl font-bold text-techlink-cyan">2</div>
                    <h3 className="text-xl font-semibold mb-3">Design Your Workflow</h3>
                    <p className="text-slate-600">
                      Build custom workflows with our intuitive drag-and-drop interface or AI assistant.
                    </p>
                    <div className="hidden md:block absolute -right-6 top-8 z-10">
                      <svg width="40" height="12" xmlns="http://www.w3.org/2000/svg">
                        <path d="M40 6L30 0v4H0v4h30v4z" fill="#CBD5E1" />
                      </svg>
                    </div>
                  </div>
                </FadeIn>
                
                <FadeIn delay={500} direction="up">
                  <div className="contain-layout">
                    <div className="mb-6 w-14 h-14 bg-techlink-cyan/10 rounded-full flex items-center justify-center text-2xl font-bold text-techlink-cyan">3</div>
                    <h3 className="text-xl font-semibold mb-3">Let AI Handle The Rest</h3>
                    <p className="text-slate-600">
                      Our AI continuously optimizes your workflows for maximum efficiency and results.
                    </p>
                  </div>
                </FadeIn>
              </div>
              
              <div className="mt-16 text-center">
                <CustomButton to="/services" rightIcon={<ArrowRight size={18} />} size="lg">
                  Explore Our Services
                </CustomButton>
              </div>
            </div>
          </section>
          
          {/* Testimonials Section */}
          <section className="py-20 contain-layout">
            <div className="container-custom">
              <FadeIn direction="up">
                <h2 className="section-title">Trusted by Innovative Teams</h2>
                <p className="section-subtitle">
                  See what our customers have to say about Tech Link
                </p>
              </FadeIn>
              
              <div className="grid md:grid-cols-3 gap-8 mt-12">
                {testimonials.map((testimonial, index) => (
                  <TestimonialCard key={index} testimonial={testimonial} index={index} />
                ))}
              </div>
              
              <div className="mt-16">
                <div className="flex flex-wrap justify-center items-center gap-8 md:gap-12 opacity-70">
                  {/* Optimized placeholder logos */}
                  <div className="h-8 w-32 bg-slate-300 rounded loading-skeleton"></div>
                  <div className="h-8 w-24 bg-slate-300 rounded loading-skeleton"></div>
                  <div className="h-8 w-36 bg-slate-300 rounded loading-skeleton"></div>
                  <div className="h-8 w-28 bg-slate-300 rounded loading-skeleton"></div>
                  <div className="h-8 w-32 bg-slate-300 rounded loading-skeleton"></div>
                </div>
              </div>
            </div>
          </section>
          
          {/* CTA Section */}
          <section className="py-16 bg-gradient-to-r from-techlink-cyan to-techlink-blue text-white contain-layout">
            <div className="container-custom">
              <div className="text-center max-w-3xl mx-auto">
                <FadeIn direction="up">
                  <h2 className="text-3xl md:text-4xl font-bold mb-6">
                    Ready to Transform Your Workflows?
                  </h2>
                  <p className="text-white/90 text-lg mb-8">
                    Join thousands of teams already using Tech Link to automate their work and boost productivity.
                  </p>
                  <div className="flex flex-col sm:flex-row justify-center space-y-4 sm:space-y-0 sm:space-x-4">
                    <CustomButton to="/booking" className="bg-white text-techlink-blue hover:bg-white/90" size="lg">
                      Book a Demo
                    </CustomButton>
                    <CustomButton to="/services" variant="outline" className="border-white text-white hover:bg-white/10" size="lg">
                      Explore Services
                    </CustomButton>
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
});

Index.displayName = 'Index';

export default Index;
