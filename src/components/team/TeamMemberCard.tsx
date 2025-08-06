
import { Linkedin, Twitter } from 'lucide-react';

interface TeamMemberProps {
  name: string;
  role: string;
  bio: string;
  imageUrl: string;
  linkedin?: string;
  twitter?: string;
}

const TeamMemberCard = ({ name, role, bio, imageUrl, linkedin, twitter }: TeamMemberProps) => {
  return (
    <div className="bg-white rounded-lg shadow-lg overflow-hidden">
      <div className="h-64 overflow-hidden">
        <img 
          src={imageUrl || '/placeholder.svg'} 
          alt={name} 
          className="w-full h-full object-cover transition-transform duration-500 hover:scale-105"
        />
      </div>
      <div className="p-6">
        <h3 className="text-xl font-bold text-gray-800">{name}</h3>
        <p className="text-techlink-cyan font-medium mb-3">{role}</p>
        <p className="text-gray-600 mb-4 line-clamp-3">{bio}</p>
        
        {(linkedin || twitter) && (
          <div className="flex gap-3">
            {linkedin && (
              <a 
                href={linkedin} 
                target="_blank" 
                rel="noopener noreferrer"
                className="text-gray-500 hover:text-techlink-blue"
                aria-label={`${name}'s LinkedIn profile`}
              >
                <Linkedin size={20} />
              </a>
            )}
            {twitter && (
              <a 
                href={twitter} 
                target="_blank" 
                rel="noopener noreferrer"
                className="text-gray-500 hover:text-[#1DA1F2]"
                aria-label={`${name}'s Twitter profile`}
              >
                <Twitter size={20} />
              </a>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default TeamMemberCard;
