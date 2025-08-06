
import PageTransition from '@/components/animations/PageTransition';
import Footer from '@/components/layout/Footer';
import Navbar from '@/components/layout/Navbar';
import FadeIn from '@/components/animations/FadeIn';
import { Button } from '@/components/ui/button';
import { Award, BarChart, Code, Settings, Shield, Users } from 'lucide-react';

const About = () => {
  // Team members data - can be modified as needed
  const teamMembers = [
    {
      name: 'EL Monzer EL Amin',
      title: 'CEO & Co-Founder',
      bio: 'Former General Manager at Improver energy  with 10+ years experience in business development.',
      image: '/HusseinLubbad.png'
    },
    {
      name: 'Hussein Lubbad',
      title: 'CTO & Co-Founder',
      bio: 'Led engineering teams at a wide range of projects. Specializes in scalable AI systems.',
      image: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1287&q=80'
    },
    {
      name: 'Marwa Salah',
      title: 'Project Manager',
      bio: 'proven track record in customer care excellence. Leveraging years of frontline experience to lead projects that drive customer-centric innovation and operational efficiency.',
      image: '/MarwaSalah.jpg'
    },
    {
      name: 'Alex Thompson',
      title: 'Head of AI Research',
      bio: 'PhD in Machine Learning from MIT. Driving innovation in our AI automation systems.',
      image: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1287&q=80'
    }
  ];

  // Values data - can be modified as needed
  const values = [
    {
      icon: <Users className="w-8 h-8" />,
      title: 'Customer First',
      description: "Everything we build starts with understanding our customers' needs and challenges."
    },
    {
      icon: <Award className="w-8 h-8" />,
      title: 'Excellence',
      description: 'We hold ourselves to the highest standards in everything we do.'
    },
    {
      icon: <Shield className="w-8 h-8" />,
      title: 'Security & Trust',
      description: "We protect our customers' data with enterprise-grade security systems and practices."
    },
    {
      icon: <Code className="w-8 h-8" />,
      title: 'Innovation',
      description: "We continuously push the boundaries of what's possible in workflow automation."
    },
    {
      icon: <BarChart className="w-8 h-8" />,
      title: 'Results-Driven',
      description: 'We measure our success by the tangible outcomes we deliver for our customers. We only win if you win'
    },
    {
      icon: <Settings className="w-8 h-8" />,
      title: 'Adaptability',
      description: 'We embrace change and continuously evolve our solutions to meet emerging needs.'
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
                  <h1 className="text-4xl md:text-5xl font-bold mb-6">About Tech Link</h1>
                  <p className="text-xl text-slate-600 mb-8">
                    We're on a mission to transform how businesses operate through intelligent automation.
                  </p>
                </FadeIn>
              </div>
            </div>
          </section>
          
          {/* Our Story Section */}
          <section className="py-20">
            <div className="container-custom">
              <div className="grid md:grid-cols-2 gap-12 items-center">
                <FadeIn direction="right">
                  <div>
                    <h2 className="text-3xl font-bold mb-6">Our Story</h2>
                    <p className="text-slate-700 mb-4">
                      Tech Link was founded in 2025 by Hussein and El Monzir, who shared a vision of making powerful automation technology accessible to businesses of all sizes.
                    </p>
                    <p className="text-slate-700 mb-4">
                      After years of working on various tech projects, they recognized a significant gap in the market: while enterprise automation tools existed, they were complex, expensive, and required specialized technical knowledge to implement and maintain.
                    </p>
                    <p className="text-slate-700 mb-4">
                      Hussein and EL Monzer believed that by combining the latest advances in AI with an intuitive, user-friendly platform, they could democratize access to powerful workflow automation. Tech Link was born from this vision.
                    </p>
                    <p className="text-slate-700">
                      Today, Tech Link serves 6 industries, from small businesses to Fortune 500 companies. We're proud to have built a platform that helps organizations save time, reduce errors, and focus on what truly matters.
                    </p>
                  </div>
                </FadeIn>
                
                <FadeIn direction="left">
                  <div className="relative">
                    <div className="absolute -top-6 -left-6 w-64 h-64 bg-techlink-cyan/10 rounded-full blur-3xl"></div>
                    <div className="absolute -bottom-6 -right-6 w-64 h-64 bg-techlink-blue/10 rounded-full blur-3xl"></div>
                    
                    {/* This would be a real image in production */}
                    <div className="relative glass rounded-xl overflow-hidden aspect-[4/3]">
                      <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-techlink-cyan/5 to-techlink-blue/5">
                        <div className="text-center p-8">
                          <div className="text-5xl font-bold mb-4 bg-gradient-to-r from-techlink-cyan to-techlink-blue bg-clip-text text-transparent">
                            <img src="Tech Link Logo.svg" alt="" />
                          </div>
                          <p className="text-slate-600 max-w-md">Founded 2025</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </FadeIn>
              </div>
            </div>
          </section>
          
          {/* Mission & Vision Section */}
          <section className="py-20 bg-slate-50">
            <div className="container-custom">
              <div className="grid md:grid-cols-2 gap-12">
                <FadeIn direction="up">
                  <div className="glass p-8 rounded-xl h-full">
                    <h2 className="text-2xl font-bold mb-4">Our Mission</h2>
                    <p className="text-slate-700">
                      To empower organizations with intelligent automation solutions that save time, reduce costs, and unlock new possibilities for growth and innovation.
                    </p>
                  </div>
                </FadeIn>
                
                <FadeIn direction="up" delay={200}>
                  <div className="glass p-8 rounded-xl h-full">
                    <h2 className="text-2xl font-bold mb-4">Our Vision</h2>
                    <p className="text-slate-700">
                      A world where businesses of all sizes can harness the full potential of AI and automation, freeing their teams to focus on creative problem-solving and strategic initiatives.
                    </p>
                  </div>
                </FadeIn>
              </div>
            </div>
          </section>
          
          {/* Values Section */}
          <section className="py-20">
            <div className="container-custom">
              <div className="text-center max-w-3xl mx-auto mb-16">
                <FadeIn direction="up">
                  <h2 className="text-3xl font-bold mb-6">Our Values</h2>
                  <p className="text-xl text-slate-600">
                    These core principles guide everything we do at Tech Link
                  </p>
                </FadeIn>
              </div>
              
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
                {values.map((value, index) => (
                  <FadeIn key={index} delay={100 * index} direction="up">
                    <div className="glass p-6 rounded-xl h-full">
                      <div className="mb-5 p-3 rounded-lg inline-block bg-techlink-cyan/10 text-techlink-cyan">
                        {value.icon}
                      </div>
                      <h3 className="text-xl font-semibold mb-3">{value.title}</h3>
                      <p className="text-slate-600">{value.description}</p>
                    </div>
                  </FadeIn>
                ))}
              </div>
            </div>
          </section>
          
          {/* Team Section */}
          <section className="py-20 bg-slate-50">
            <div className="container-custom">
              <div className="text-center max-w-3xl mx-auto mb-16">
                <FadeIn direction="up">
                  <h2 className="text-3xl font-bold mb-6">Our Leadership Team</h2>
                  <p className="text-xl text-slate-600">
                    Meet the passionate experts behind Tech Link's innovation and success
                  </p>
                </FadeIn>
              </div>
              
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
                {teamMembers.map((member, index) => (
                  <FadeIn key={index} delay={100 * index} direction="up">
                    <div className="glass overflow-hidden rounded-xl h-full">
                      <div className="aspect-[4/3] relative overflow-hidden">
                        <img 
                          src={member.image}
                          alt={member.name}
                          className="w-full h-full object-cover transition-transform duration-500 hover:scale-110"
                        />
                      </div>
                      <div className="p-6">
                        <h3 className="text-xl font-semibold mb-1">{member.name}</h3>
                        <p className="text-techlink-cyan mb-3">{member.title}</p>
                        <p className="text-slate-600">{member.bio}</p>
                      </div>
                    </div>
                  </FadeIn>
                ))}
              </div>
            </div>
          </section>
          
          {/* Investors Section - if applicable */}
          <section className="py-20">
            <div className="container-custom">
              <div className="text-center max-w-3xl mx-auto mb-16">
                <FadeIn direction="up">
                  <h2 className="text-3xl font-bold mb-6">Backed By</h2>
                  <p className="text-xl text-slate-600">
                    We're proud to be supported by world-class investors who share our vision
                  </p>
                </FadeIn>
              </div>
              
              <div className="flex flex-wrap justify-center items-center gap-12 md:gap-16">
                {/* Placeholder logos - replace with actual investor logos */}
                <FadeIn direction="up"><div className="h-12 w-40 bg-slate-200 rounded"></div></FadeIn>
                <FadeIn direction="up" delay={100}><div className="h-12 w-48 bg-slate-200 rounded"></div></FadeIn>
                <FadeIn direction="up" delay={200}><div className="h-12 w-36 bg-slate-200 rounded"></div></FadeIn>
                <FadeIn direction="up" delay={300}><div className="h-12 w-44 bg-slate-200 rounded"></div></FadeIn>
              </div>
            </div>
          </section>
          
          {/* Join Us Section */}
          <section className="py-20 bg-gradient-to-r from-techlink-cyan to-techlink-blue text-white">
            <div className="container-custom">
              <div className="grid md:grid-cols-2 gap-12 items-center">
                <FadeIn direction="right">
                  <div>
                    <h2 className="text-3xl md:text-4xl font-bold mb-6">Join Our Team</h2>
                    <p className="text-white/90 text-lg mb-6">
                      We're always looking for talented individuals who are passionate about automation, AI, and creating exceptional user experiences.
                    </p>
                    <Button className="bg-white text-techlink-blue hover:bg-white/90" size="lg">
                      View Open Positions
                    </Button>
                  </div>
                </FadeIn>
                
                <FadeIn direction="left">
                  <div className="glass bg-white/10 backdrop-blur-md p-8 rounded-xl border border-white/20">
                    <h3 className="text-2xl font-semibold mb-4">Why Work at Tech Link?</h3>
                    <ul className="space-y-3">
                      <li className="flex items-start">
                        <span className="text-white mr-2 mt-1">•</span>
                        <span>Work on cutting-edge AI and automation technology</span>
                      </li>
                      <li className="flex items-start">
                        <span className="text-white mr-2 mt-1">•</span>
                        <span>Collaborative, inclusive culture that values diverse perspectives</span>
                      </li>
                      <li className="flex items-start">
                        <span className="text-white mr-2 mt-1">•</span>
                        <span>Flexible work arrangements and competitive benefits</span>
                      </li>
                      <li className="flex items-start">
                        <span className="text-white mr-2 mt-1">•</span>
                        <span>Opportunities for professional growth and development</span>
                      </li>
                      <li className="flex items-start">
                        <span className="text-white mr-2 mt-1">•</span>
                        <span>Make a real impact on thousands of businesses worldwide</span>
                      </li>
                    </ul>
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

export default About;
