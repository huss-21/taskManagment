
import React, { memo } from 'react';
import { Calendar, Clock } from 'lucide-react';

interface PastWebinarCardProps {
  webinar: {
    id: string;
    title: string;
    date: string;
    time: string;
    presenter: string;
    description: string;
    recordingUrl: string;
    slidesUrl: string;
  };
}

const PastWebinarCard = memo(({ webinar }: PastWebinarCardProps) => {
  return (
    <div className="glass p-6 rounded-xl">
      <div className="flex flex-col md:flex-row md:items-center">
        <div className="flex-1 mb-4 md:mb-0">
          <h3 className="text-xl font-semibold mb-2">{webinar.title}</h3>
          <div className="flex items-center text-slate-600 text-sm mb-2">
            <Calendar className="w-4 h-4 mr-1 text-techlink-cyan" />
            <span className="mr-3">{webinar.date}</span>
            <Clock className="w-4 h-4 mr-1 text-techlink-cyan" />
            <span>{webinar.time}</span>
          </div>
          <p className="text-slate-700 text-sm">{webinar.description}</p>
        </div>
        
        <div className="md:ml-6 flex flex-wrap md:flex-nowrap gap-2">
          <a
            href={webinar.recordingUrl}
            className="px-4 py-2 bg-techlink-cyan text-white rounded-lg hover:bg-opacity-90 transition-colors duration-300 text-sm flex items-center justify-center"
          >
            <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            Watch Recording
          </a>
          <a
            href={webinar.slidesUrl}
            className="px-4 py-2 border border-techlink-cyan text-techlink-cyan rounded-lg hover:bg-techlink-cyan/10 transition-colors duration-300 text-sm flex items-center justify-center"
          >
            <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
            </svg>
            Download Slides
          </a>
        </div>
      </div>
    </div>
  );
});

PastWebinarCard.displayName = 'PastWebinarCard';

export default PastWebinarCard;
