
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { useNavigate } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';

interface ServiceProps {
  id: string;
  title: string;
  description: string;
  icon: string;
  features: string;
  videoUrl?: string;
}

const ServiceCard = ({ id, title, description, icon, features, videoUrl }: ServiceProps) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const navigate = useNavigate();
  
  // Convert features string to array
  const featuresList = features.split('\n').filter(feature => feature.trim() !== '');
  
  const handleLearnMore = () => {
    navigate(`/services/${id}`);
  };
  
  return (
    <div className="bg-white shadow-lg rounded-lg overflow-hidden hover:shadow-xl transition-shadow duration-300">
      <div className="p-6">
        <div className="w-12 h-12 flex items-center justify-center rounded-lg bg-techlink-cyan/10 text-techlink-cyan text-2xl mb-5">
          {icon}
        </div>
        
        <h3 className="text-xl font-bold text-gray-800 mb-3">{title}</h3>
        <p className="text-gray-600 mb-6">{description}</p>
        
        {featuresList.length > 0 && (
          <div className="mb-6">
            <h4 className="uppercase text-sm font-semibold text-gray-500 mb-3">FEATURES</h4>
            <ul className="space-y-2">
              {(isExpanded ? featuresList : featuresList.slice(0, 5)).map((feature, index) => (
                <li key={index} className="flex items-start">
                  <span className="text-techlink-cyan mr-2 text-lg">•</span>
                  <span className="text-gray-600">{feature}</span>
                </li>
              ))}
            </ul>
            
            {featuresList.length > 5 && (
              <button 
                onClick={() => setIsExpanded(!isExpanded)}
                className="mt-3 text-techlink-cyan hover:text-techlink-blue text-sm font-medium"
              >
                {isExpanded ? 'Show less' : `Show all ${featuresList.length} features`}
              </button>
            )}
          </div>
        )}
        
        <Button 
          onClick={handleLearnMore} 
          className="w-full flex justify-center items-center"
          variant="outline"
        >
          Learn More <ArrowRight className="ml-2 h-4 w-4" />
        </Button>
      </div>
    </div>
  );
};

export default ServiceCard;
