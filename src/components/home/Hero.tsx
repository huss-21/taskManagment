
import { ArrowRight } from 'lucide-react';
import CustomButton from '../ui/CustomButton';
import FadeIn from '../animations/FadeIn';

const Hero = () => {
  return (
    <div className="relative pt-28 pb-20 md:pt-36 md:pb-32 overflow-hidden">
      {/* Background decorations */}
      <div className="absolute top-0 left-0 right-0 h-[500px] bg-gradient-to-b from-techlink-cyan/5 to-transparent" aria-hidden="true"></div>
      <div className="absolute -top-40 -right-40 w-96 h-96 rounded-full bg-techlink-cyan/10 blur-3xl" aria-hidden="true"></div>
      <div className="absolute top-60 -left-40 w-96 h-96 rounded-full bg-techlink-blue/10 blur-3xl" aria-hidden="true"></div>
      
      <div className="container-custom relative">
        <div className="flex flex-col lg:flex-row items-center">
          {/* Hero content */}
          <div className="w-full lg:w-1/2 text-center lg:text-left">
            <FadeIn delay={100} direction="up">
              <span className="inline-block px-3 py-1 mb-6 text-sm font-medium bg-techlink-cyan/10 text-techlink-cyan rounded-full">
                Scale with confidence
              </span>
            </FadeIn>
            
            <FadeIn delay={200} direction="up">
              <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold mb-6 leading-tight">
                Automations that scale
              </h1>
            </FadeIn>
            
            <FadeIn delay={300} direction="up">
              <p className="text-lg text-slate-600 mb-8 max-w-xl mx-auto lg:mx-0">
                Connect your tools, automate your workflows, and let AI handle the repetitive tasks so your team can focus on what really matters.
              </p>
            </FadeIn>
            
            <FadeIn delay={400} direction="up">
              <div className="flex flex-col sm:flex-row justify-center lg:justify-start space-y-4 sm:space-y-0 sm:space-x-4">
                <CustomButton size="lg" to="/booking" rightIcon={<ArrowRight size={18} />}>
                  Get Started
                </CustomButton>
                <CustomButton size="lg" variant="outline" to="/services">
                  Explore Services
                </CustomButton>
              </div>
            </FadeIn>
          </div>
          
          {/* Hero illustration */}
          <div className="w-full lg:w-1/2 mt-12 lg:mt-0">
            <FadeIn delay={500} direction="left">
              <div className="relative">
                <div className="absolute -top-10 -left-10 w-40 h-40 bg-techlink-cyan/20 rounded-full blur-2xl animate-pulse-subtle" aria-hidden="true"></div>
                <div className="absolute -bottom-10 -right-10 w-40 h-40 bg-techlink-blue/20 rounded-full blur-2xl animate-pulse-subtle animation-delay-1000" aria-hidden="true"></div>
                
                {/* This would normally be a real image but for now we're creating a placeholder */}
                <div className="relative glass rounded-2xl overflow-hidden shadow-2xl">
                  <div className="aspect-video bg-gradient-to-br from-techlink-cyan/5 to-techlink-blue/5 p-8 flex items-center justify-center">
                    <div className="w-full max-w-md">
                      <div className="h-6 bg-techlink-cyan/20 rounded-full mb-4 w-1/3"></div>
                      <div className="h-10 bg-white/90 rounded-lg mb-6 w-full shadow-sm"></div>
                      
                      <div className="flex items-center space-x-4 mb-6">
                        <div className="h-14 w-14 rounded-lg bg-techlink-cyan/90 flex items-center justify-center text-white font-bold">AI</div>
                        <div className="flex-1">
                          <div className="h-4 bg-white/80 rounded-full mb-2 w-2/3"></div>
                          <div className="h-3 bg-white/60 rounded-full w-5/6"></div>
                        </div>
                      </div>
                      
                      <div className="flex items-center space-x-3 mb-4">
                        <div className="w-1/3 h-24 rounded-lg bg-white/80 p-3">
                          <div className="h-3 bg-techlink-cyan/30 rounded-full mb-2"></div>
                          <div className="h-3 bg-techlink-cyan/30 rounded-full mb-2 w-4/5"></div>
                          <div className="h-8 bg-techlink-cyan/20 rounded-md mt-4"></div>
                        </div>
                        <div className="flex-1 h-24 rounded-lg bg-white/80 p-3">
                          <div className="h-3 bg-techlink-blue/30 rounded-full mb-2"></div>
                          <div className="h-3 bg-techlink-blue/30 rounded-full mb-2 w-4/5"></div>
                          <div className="h-8 bg-techlink-blue/20 rounded-md mt-4"></div>
                        </div>
                      </div>
                      
                      <div className="h-10 bg-techlink-cyan rounded-lg w-1/2 ml-auto flex items-center justify-center">
                        <div className="h-3 bg-white/90 rounded-full w-2/3"></div>
                      </div>
                    </div>
                  </div>
                  
                  {/* Animated elements to represent automation */}
                  <div className="absolute top-1/4 left-1/4 w-2 h-2 bg-techlink-cyan rounded-full animate-ping"></div>
                  <div className="absolute bottom-1/3 right-1/3 w-2 h-2 bg-techlink-blue rounded-full animate-ping animation-delay-500"></div>
                  <div className="absolute bottom-1/4 left-1/3 w-2 h-2 bg-techlink-cyan rounded-full animate-ping animation-delay-1000"></div>
                </div>
              </div>
            </FadeIn>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Hero;
