
import { Bot, Zap, BarChart, Clock, Database, Globe } from 'lucide-react';
import FadeIn from '../animations/FadeIn';

// Feature data - can be modified as needed
const features = [
  {
    icon: <Bot className="w-8 h-8 text-techlink-cyan" />,
    title: 'AI-Powered Automations',
    description: 'Our intelligent system learns from your workflows and suggests optimizations automatically.'
  },
  {
    icon: <Zap className="w-8 h-8 text-techlink-cyan" />,
    title: 'Lightning Fast Setup',
    description: 'Get your first automation up and running in minutes, not weeks.'
  },
  {
    icon: <BarChart className="w-8 h-8 text-techlink-cyan" />,
    title: 'Detailed Analytics',
    description: 'Track performance and ROI with comprehensive dashboards and reports.'
  },
  {
    icon: <Clock className="w-8 h-8 text-techlink-cyan" />,
    title: 'Time-Saving Workflows',
    description: 'Reduce manual work by up to 80% with smart workflow automations.'
  },
  {
    icon: <Database className="w-8 h-8 text-techlink-cyan" />,
    title: 'Seamless Integrations',
    description: 'Connect with 1000+ apps and services without any coding knowledge.'
  },
  {
    icon: <Globe className="w-8 h-8 text-techlink-cyan" />,
    title: 'Enterprise Security',
    description: 'Bank-level encryption and compliance with global security standards.'
  }
];

const FeatureSection = () => {
  return (
    <section className="py-20 bg-white">
      <div className="container-custom">
        <FadeIn direction="up">
          <h2 className="section-title">Powerful Features <br className="sm:hidden" />for Your Business</h2>
          <p className="section-subtitle">
            Streamline your operations with our comprehensive suite of automation tools
          </p>
        </FadeIn>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-8 mt-12">
          {features.map((feature, index) => (
            <FadeIn key={index} delay={100 * index} direction="up" className="h-full">
              <div className="h-full p-6 rounded-xl border border-slate-100 bg-slate-50/50 hover:bg-white hover:shadow-lg hover:border-transparent transition-all duration-300">
                <div className="mb-5 p-3 rounded-lg inline-block bg-techlink-cyan/10">
                  {feature.icon}
                </div>
                <h3 className="text-xl font-semibold mb-3">{feature.title}</h3>
                <p className="text-slate-600">{feature.description}</p>
              </div>
            </FadeIn>
          ))}
        </div>
      </div>
    </section>
  );
};

export default FeatureSection;
