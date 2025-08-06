
import React, { memo } from 'react';
import { Calendar, Clock, Users } from 'lucide-react';

interface WebinarCardProps {
  webinar: {
    id: string;
    title: string;
    date: string;
    time: string;
    duration: string;
    presenter: string;
    attendees: string;
    description: string;
    image: string;
    tags: string[];
  };
  onRegister: (webinar: { id: string; title: string }) => void;
}

const WebinarCard = memo(({ webinar, onRegister }: WebinarCardProps) => {
  return (
    <div className="glass rounded-xl overflow-hidden h-full flex flex-col">
      <div 
        className="h-48 bg-cover bg-center loading-skeleton"
        style={{ backgroundImage: `url(${webinar.image})` }}
      />
      <div className="p-6 flex-1 flex flex-col">
        <div className="flex mb-4">
          {webinar.tags.map(tag => (
            <span key={tag} className="mr-2 px-2 py-1 bg-techlink-cyan/10 text-techlink-cyan text-xs font-medium rounded-full">
              {tag}
            </span>
          ))}
        </div>
        
        <h3 className="text-xl font-semibold mb-3">{webinar.title}</h3>
        
        <div className="flex items-center text-slate-600 text-sm mb-2">
          <Calendar className="w-4 h-4 mr-1 text-techlink-cyan" />
          <span className="mr-3">{webinar.date}</span>
          <Clock className="w-4 h-4 mr-1 text-techlink-cyan" />
          <span>{webinar.time}</span>
        </div>
        
        <div className="text-slate-600 text-sm mb-4">
          <span className="font-medium">Duration:</span> {webinar.duration}
        </div>
        
        <p className="text-slate-700 text-sm mb-6 line-clamp-3">{webinar.description}</p>
        
        <div className="mt-auto">
          <button
            onClick={() => onRegister({ id: webinar.id, title: webinar.title })}
            className="w-full px-4 py-2 bg-techlink-cyan text-white rounded-lg hover:bg-opacity-90 transition-colors duration-300"
          >
            Register Now
          </button>
        </div>
      </div>
    </div>
  );
});

WebinarCard.displayName = 'WebinarCard';

export default WebinarCard;
