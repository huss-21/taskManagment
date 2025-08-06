
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import JobApplicationForm from './JobApplicationForm';

interface JobProps {
  id?: string;
  title: string;
  description: string;
  location: string;
  type: string;
  requirements: string;
}

const JobCard = ({ id, title, description, location, type, requirements }: JobProps) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const [isApplicationFormOpen, setIsApplicationFormOpen] = useState(false);
  
  // Convert requirements string to array
  const requirementsList = requirements.split('\n').filter(req => req.trim() !== '');
  
  const handleApplyClick = () => {
    if (!id) {
      console.error('Job ID is required to apply');
      return;
    }
    setIsApplicationFormOpen(true);
  };
  
  return (
    <>
      <div className="bg-white shadow-lg rounded-lg overflow-hidden mb-6">
        <div className="p-6">
          <h3 className="text-2xl font-bold text-gray-800 mb-2">{title}</h3>
          
          <div className="flex flex-wrap gap-2 mb-4">
            <span className="px-3 py-1 bg-gray-100 text-gray-700 rounded-full text-sm">{location}</span>
            <span className="px-3 py-1 bg-techlink-cyan/10 text-techlink-cyan rounded-full text-sm">{type}</span>
          </div>
          
          <div className="mb-4">
            <h4 className="font-semibold text-gray-700 mb-2">Description</h4>
            <p className="text-gray-600">{description}</p>
          </div>
          
          {requirementsList.length > 0 && (
            <div className="mb-4">
              <h4 className="font-semibold text-gray-700 mb-2">Requirements</h4>
              <ul className="space-y-1">
                {(isExpanded ? requirementsList : requirementsList.slice(0, 3)).map((requirement, index) => (
                  <li key={index} className="flex items-start">
                    <span className="text-techlink-cyan mr-2">•</span>
                    <span className="text-gray-600">{requirement}</span>
                  </li>
                ))}
              </ul>
              
              {requirementsList.length > 3 && (
                <button 
                  onClick={() => setIsExpanded(!isExpanded)}
                  className="mt-2 text-techlink-cyan hover:text-techlink-blue text-sm font-medium"
                >
                  {isExpanded ? 'Show less' : `Show all ${requirementsList.length} requirements`}
                </button>
              )}
            </div>
          )}
          
          <Button onClick={handleApplyClick} disabled={!id}>
            Apply Now
          </Button>
        </div>
      </div>

      {id && (
        <JobApplicationForm
          jobId={id}
          jobTitle={title}
          isOpen={isApplicationFormOpen}
          onClose={() => setIsApplicationFormOpen(false)}
        />
      )}
    </>
  );
};

export default JobCard;
