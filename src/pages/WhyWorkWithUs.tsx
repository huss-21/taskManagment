import PageTransition from '@/components/animations/PageTransition';
import Layout from '@/components/layout/Layout';
import FadeIn from '@/components/animations/FadeIn';
import Button from '@/components/ui/button';
import { ArrowRight, CheckCircle, Clock, Code, DollarSign, HeadphonesIcon, Lightbulb, Shield, ThumbsUp, Users } from 'lucide-react';

const WhyWorkWithUs = () => {
  // Benefits data - can be modified as needed
  const benefits = [
    {
      icon: <Lightbulb className="w-10 h-10" />,
      title: 'AI-Powered Innovation',
      description: 'Our cutting-edge AI technology continuously learns and improves, providing increasingly intelligent automation solutions over time.'
    },
    {
      icon: <ThumbsUp className="w-10 h-10" />,
      title: 'User-Friendly Platform',
      description: 'Intuitive interface designed for users of all technical levels, making powerful automation accessible to everyone.'
    },
    {
      icon: <DollarSign className="w-10 h-10" />,
      title: 'Proven ROI',
      description: 'Our customers typically see a 300% return on investment within the first year of implementing TechLink solutions.'
    },
    {
      icon: <Shield className="w-10 h-10" />,
      title: 'Enterprise-Grade Security',
      description: 'Bank-level encryption and compliance with industry standards ensure your data remains secure and protected.'
    },
    {
      icon: <HeadphonesIcon className="w-10 h-10" />,
      title: 'Dedicated Support',
      description: 'Our customer success team is committed to your satisfaction and available to help whenever you need assistance.'
    },
    {
      icon: <Code className="w-10 h-10" />,
      title: 'Extensive Integration',
      description: 'Connect with over 1,000+ applications and services, ensuring seamless operation with your existing tech stack.'
    }
  ];

  // Case studies data - can be modified as needed
  const caseStudies = [
    {
      company: 'Acme Financial',
      industry: 'Financial Services',
      challenge: 'Manual customer onboarding process taking 2-3 days to complete, with high error rates.',
      solution: 'Implemented an automated onboarding workflow with AI-powered document verification.',
      results: [
        'Reduced onboarding time from days to minutes',
        'Decreased errors by 95%',
        'Improved customer satisfaction by 35%',
        'Saved 120+ hours per month in manual work'
      ],
      logo: 'https://via.placeholder.com/150'
    },
    {
      company: 'HealthPro Solutions',
      industry: 'Healthcare',
      challenge: 'Inefficient patient data management across multiple systems leading to delays in care.',
      solution: 'Created an integrated data pipeline with automated synchronization between systems.',
      results: [
        'Eliminated data silos across departments',
        'Reduced administrative work by 70%',
        'Improved patient data accuracy by 99.8%',
        'Enabled real-time access to critical information'
      ],
      logo: 'https://via.placeholder.com/150'
    },
    {
      company: 'GlobeRetail',
      industry: 'E-Commerce',
      challenge: 'Managing inventory across 12 warehouses and 200+ product categories manually.',
      solution: 'Deployed an AI-powered inventory management system with predictive analytics.',
      results: [
        'Reduced stockouts by 85%',
        'Decreased excess inventory by 32%',
        'Automated reordering for 90% of products',
        'Saved $1.2M annually in operational costs'
      ],
      logo: 'https://via.placeholder.com/150'
    }
  ];

  // Advantages data - can be modified as needed
  const advantages = [
    {
      title: 'Time Savings',
      description: 'Reduce time spent on repetitive tasks by up to 80%',
      icon: <Clock className="w-6 h-6" />
    },
    {
      title: 'Error Reduction',
      description: 'Minimize human errors in critical processes',
      icon: <CheckCircle className="w-6 h-6" />
    },
    {
      title: 'Scalability',
      description: 'Easily scale your automation as your business grows',
      icon: <Users className="w-6 h-6" />
    }
  ];

  return (
    <PageTransition>
      <Layout>
        <main className="pt-8">
          {/* Hero Section */}
          <section className="py-16 md:py-20 bg-gradient-to-r from-techlink-cyan/10 to-techlink-blue/10">
            <div className="container-custom">
              <div className="text-center max-w-3xl mx-auto">
                <FadeIn direction="up">
                  <h1 className="text-4xl md:text-5xl font-bold mb-6">Why Work With Us</h1>
                  <p className="text-xl text-slate-600 mb-8">
                    Discover the TechLink difference and how we've helped thousands of businesses transform their operations.
                  </p>
                </FadeIn>
              </div>
            </div>
          </section>
          
          {/* Benefits Section */}
          <section className="py-20">
            <div className="container-custom">
              <FadeIn direction="up">
                <h2 className="text-3xl font-bold mb-12 text-center">The TechLink Advantage</h2>
              </FadeIn>
              
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
                {benefits.map((benefit, index) => (
                  <FadeIn key={index} delay={100 * index} direction="up">
                    <div className="glass p-8 rounded-xl h-full">
                      <div className="mb-6 p-3 inline-block text-techlink-cyan">
                        {benefit.icon}
                      </div>
                      <h3 className="text-xl font-semibold mb-4">{benefit.title}</h3>
                      <p className="text-slate-600">{benefit.description}</p>
                    </div>
                  </FadeIn>
                ))}
              </div>
            </div>
          </section>
          
          {/* Comparison Section */}
          <section className="py-20 bg-slate-50">
            <div className="container-custom">
              <div className="text-center max-w-3xl mx-auto mb-16">
                <FadeIn direction="up">
                  <h2 className="text-3xl font-bold mb-6">How We Compare</h2>
                  <p className="text-xl text-slate-600">
                    See why TechLink outperforms traditional automation solutions
                  </p>
                </FadeIn>
              </div>
              
              <FadeIn direction="up">
                <div className="overflow-x-auto">
                  <table className="w-full glass rounded-xl">
                    <thead>
                      <tr className="border-b border-slate-200">
                        <th className="p-4 text-left"></th>
                        <th className="p-4 text-center font-bold text-xl text-techlink-cyan">TechLink</th>
                        <th className="p-4 text-center font-bold text-xl text-slate-500">Traditional Solutions</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr className="border-b border-slate-200">
                        <td className="p-4 font-medium">Implementation Time</td>
                        <td className="p-4 text-center">Days to weeks</td>
                        <td className="p-4 text-center">Months to years</td>
                      </tr>
                      <tr className="border-b border-slate-200">
                        <td className="p-4 font-medium">Technical Expertise Required</td>
                        <td className="p-4 text-center">Minimal - user-friendly interface</td>
                        <td className="p-4 text-center">Significant - often requires dedicated IT team</td>
                      </tr>
                      <tr className="border-b border-slate-200">
                        <td className="p-4 font-medium">AI Capabilities</td>
                        <td className="p-4 text-center">Advanced - continuous learning and optimization</td>
                        <td className="p-4 text-center">Basic or non-existent</td>
                      </tr>
                      <tr className="border-b border-slate-200">
                        <td className="p-4 font-medium">Integrations</td>
                        <td className="p-4 text-center">1,000+ pre-built connectors</td>
                        <td className="p-4 text-center">Limited - often requires custom development</td>
                      </tr>
                      <tr className="border-b border-slate-200">
                        <td className="p-4 font-medium">Scalability</td>
                        <td className="p-4 text-center">Highly scalable cloud infrastructure</td>
                        <td className="p-4 text-center">Often requires significant upgrades</td>
                      </tr>
                      <tr className="border-b border-slate-200">
                        <td className="p-4 font-medium">ROI Timeline</td>
                        <td className="p-4 text-center">Typically within 3-6 months</td>
                        <td className="p-4 text-center">Often 12+ months</td>
                      </tr>
                      <tr>
                        <td className="p-4 font-medium">Ongoing Support</td>
                        <td className="p-4 text-center">Dedicated success team and community</td>
                        <td className="p-4 text-center">Often limited to technical support</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </FadeIn>
            </div>
          </section>
          
          {/* Stats Section */}
          <section className="py-16 bg-gradient-to-r from-techlink-cyan to-techlink-blue text-white">
            <div className="container-custom">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-center">
                {advantages.map((advantage, index) => (
                  <FadeIn key={index} delay={100 * index} direction="up">
                    <div className="p-6">
                      <div className="w-12 h-12 rounded-full bg-white/10 flex items-center justify-center mx-auto mb-4">
                        {advantage.icon}
                      </div>
                      <h3 className="text-xl font-semibold mb-2">{advantage.title}</h3>
                      <p className="text-white/80">{advantage.description}</p>
                    </div>
                  </FadeIn>
                ))}
              </div>
            </div>
          </section>
          
          {/* Case Studies Section */}
          <section className="py-20">
            <div className="container-custom">
              <div className="text-center max-w-3xl mx-auto mb-16">
                <FadeIn direction="up">
                  <h2 className="text-3xl font-bold mb-6">Success Stories</h2>
                  <p className="text-xl text-slate-600">
                    See how TechLink has transformed operations for organizations across industries
                  </p>
                </FadeIn>
              </div>
              
              <div className="space-y-12">
                {caseStudies.map((study, index) => (
                  <FadeIn key={index} delay={100 * index} direction="up">
                    <div className="glass rounded-xl overflow-hidden">
                      <div className="grid md:grid-cols-3">
                        <div className="md:col-span-1 bg-gradient-to-br from-techlink-cyan/10 to-techlink-blue/10 p-8 flex flex-col justify-between">
                          <div>
                            <div className="mb-6 w-24 h-24 rounded-lg bg-white shadow-sm flex items-center justify-center">
                              {/* This would be the actual company logo */}
                              <div className="text-lg font-bold text-slate-800">{study.company.substring(0, 2)}</div>
                            </div>
                            <h3 className="text-xl font-semibold mb-2">{study.company}</h3>
                            <p className="text-techlink-cyan">{study.industry}</p>
                          </div>
                          
                          <div className="mt-8">
                            <Button to="/booking" rightIcon={<ArrowRight size={16} />} size="sm">
                              Read Full Case Study
                            </Button>
                          </div>
                        </div>
                        
                        <div className="md:col-span-2 p-8">
                          <div className="mb-6">
                            <h4 className="text-lg font-semibold mb-2">Challenge</h4>
                            <p className="text-slate-600">{study.challenge}</p>
                          </div>
                          
                          <div className="mb-6">
                            <h4 className="text-lg font-semibold mb-2">Solution</h4>
                            <p className="text-slate-600">{study.solution}</p>
                          </div>
                          
                          <div>
                            <h4 className="text-lg font-semibold mb-2">Results</h4>
                            <ul className="grid md:grid-cols-2 gap-x-4 gap-y-2">
                              {study.results.map((result, i) => (
                                <li key={i} className="flex items-start">
                                  <CheckCircle className="w-5 h-5 text-techlink-cyan shrink-0 mr-2 mt-0.5" />
                                  <span className="text-slate-600">{result}</span>
                                </li>
                              ))}
                            </ul>
                          </div>
                        </div>
                      </div>
                    </div>
                  </FadeIn>
                ))}
              </div>
              
              <div className="text-center mt-12">
                <Button to="/booking" variant="outline" size="lg" rightIcon={<ArrowRight size={18} />}>
                  View More Case Studies
                </Button>
              </div>
            </div>
          </section>
          
          {/* Testimonials Section */}
          <section className="py-20 bg-slate-50">
            <div className="container-custom">
              <div className="text-center max-w-3xl mx-auto mb-16">
                <FadeIn direction="up">
                  <h2 className="text-3xl font-bold mb-6">What Our Customers Say</h2>
                  <p className="text-xl text-slate-600">
                    Hear directly from the organizations that have transformed their operations with TechLink
                  </p>
                </FadeIn>
              </div>
              
              <div className="grid md:grid-cols-3 gap-8">
                <FadeIn direction="up">
                  <div className="glass p-6 rounded-xl h-full flex flex-col">
                    <div className="flex-1">
                      <svg className="h-8 w-8 text-techlink-cyan mb-4" fill="currentColor" viewBox="0 0 24 24">
                        <path d="M14.017 21v-7.391c0-5.704 3.731-9.57 8.983-10.609l.995 2.151c-2.432.917-3.995 3.638-3.995 5.849h4v10h-9.983zm-14.017 0v-7.391c0-5.704 3.748-9.57 9-10.609l.996 2.151c-2.433.917-3.996 3.638-3.996 5.849h3.983v10h-9.983z" />
                      </svg>
                      <p className="text-slate-700 mb-6">
                        "TechLink has completely transformed how our team operates. We've automated countless manual processes, reducing errors and freeing up our staff to focus on strategic initiatives."
                      </p>
                    </div>
                    <div>
                      <p className="font-semibold">Michael Rodriguez</p>
                      <p className="text-sm text-slate-500">CTO, TechSolutions</p>
                    </div>
                  </div>
                </FadeIn>
                
                <FadeIn direction="up" delay={200}>
                  <div className="glass p-6 rounded-xl h-full flex flex-col">
                    <div className="flex-1">
                      <svg className="h-8 w-8 text-techlink-cyan mb-4" fill="currentColor" viewBox="0 0 24 24">
                        <path d="M14.017 21v-7.391c0-5.704 3.731-9.57 8.983-10.609l.995 2.151c-2.432.917-3.995 3.638-3.995 5.849h4v10h-9.983zm-14.017 0v-7.391c0-5.704 3.748-9.57 9-10.609l.996 2.151c-2.433.917-3.996 3.638-3.996 5.849h3.983v10h-9.983z" />
                      </svg>
                      <p className="text-slate-700 mb-6">
                        "What impressed me most about TechLink was how quickly we were able to implement and see results. Within the first month, we had automated our entire customer onboarding process and reduced processing time by 87%."
                      </p>
                    </div>
                    <div>
                      <p className="font-semibold">Sarah Chen</p>
                      <p className="text-sm text-slate-500">Director of Operations, Acme Inc.</p>
                    </div>
                  </div>
                </FadeIn>
                
                <FadeIn direction="up" delay={400}>
                  <div className="glass p-6 rounded-xl h-full flex flex-col">
                    <div className="flex-1">
                      <svg className="h-8 w-8 text-techlink-cyan mb-4" fill="currentColor" viewBox="0 0 24 24">
                        <path d="M14.017 21v-7.391c0-5.704 3.731-9.57 8.983-10.609l.995 2.151c-2.432.917-3.995 3.638-3.995 5.849h4v10h-9.983zm-14.017 0v-7.391c0-5.704 3.748-9.57 9-10.609l.996 2.151c-2.433.917-3.996 3.638-3.996 5.849h3.983v10h-9.983z" />
                      </svg>
                      <p className="text-slate-700 mb-6">
                        "The AI capabilities of TechLink are truly game-changing. The system continuously learns and improves, suggesting optimizations we hadn't even considered. It's like having an additional team member focused solely on improving efficiency."
                      </p>
                    </div>
                    <div>
                      <p className="font-semibold">Jennifer Park</p>
                      <p className="text-sm text-slate-500">VP of Product, Innovate AI</p>
                    </div>
                  </div>
                </FadeIn>
              </div>
            </div>
          </section>
          
          {/* CTA Section */}
          <section className="py-16 bg-gradient-to-r from-techlink-cyan to-techlink-blue text-white">
            <div className="container-custom">
              <div className="text-center max-w-3xl mx-auto">
                <FadeIn direction="up">
                  <h2 className="text-3xl md:text-4xl font-bold mb-6">
                    Ready to Transform Your Business?
                  </h2>
                  <p className="text-white/90 text-lg mb-8">
                    Schedule a free consultation with our automation experts to discuss your unique needs and challenges.
                  </p>
                  <Button to="/booking" className="bg-white text-techlink-blue hover:bg-white/90" size="lg">
                    Book Your Free Consultation
                  </Button>
                </FadeIn>
              </div>
            </div>
          </section>
        </main>
      </Layout>
    </PageTransition>
  );
};

export default WhyWorkWithUs;
