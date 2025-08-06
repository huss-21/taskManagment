
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Calendar, ExternalLink } from 'lucide-react';
import { format } from 'date-fns';

interface CalendarIntegrationProps {
  consultationData: {
    firstName: string;
    lastName: string;
    email: string;
    company: string;
    date: Date;
    time: string;
  };
}

const CalendarIntegration = ({ consultationData }: CalendarIntegrationProps) => {
  const [isGeneratingLink, setIsGeneratingLink] = useState(false);

  // Convert time string to 24-hour format for calendar integration
  const convertTimeTo24Hour = (timeStr: string): string => {
    const timeParts = timeStr.match(/(\d+):(\d+)\s?(AM|PM)/i);
    if (!timeParts) return '09:00';
    
    let hours = parseInt(timeParts[1], 10);
    const minutes = timeParts[2];
    const period = timeParts[3].toUpperCase();
    
    if (period === 'PM' && hours < 12) hours += 12;
    if (period === 'AM' && hours === 12) hours = 0;
    
    return `${hours.toString().padStart(2, '0')}:${minutes}`;
  };

  // Generate calendar event details
  const generateEventDetails = () => {
    const startTime = convertTimeTo24Hour(consultationData.time);
    const [hours, minutes] = startTime.split(':');
    
    // Create start datetime
    const startDateTime = new Date(consultationData.date);
    startDateTime.setHours(parseInt(hours), parseInt(minutes), 0, 0);
    
    // Create end datetime (30 minutes later)
    const endDateTime = new Date(startDateTime);
    endDateTime.setMinutes(endDateTime.getMinutes() + 30);
    
    const title = `Tech Link Consultation - ${consultationData.firstName} ${consultationData.lastName}`;
    const description = `Business automation consultation with Tech Link for ${consultationData.company}.\n\nContact: ${consultationData.email}`;
    const location = 'Video Call (Link will be provided via email)';
    
    return {
      title,
      description,
      location,
      startDateTime,
      endDateTime
    };
  };

  // Generate Google Calendar URL
  const generateGoogleCalendarUrl = () => {
    const event = generateEventDetails();
    
    const googleDateFormat = (date: Date) => {
      return date.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
    };
    
    const params = new URLSearchParams({
      action: 'TEMPLATE',
      text: event.title,
      dates: `${googleDateFormat(event.startDateTime)}/${googleDateFormat(event.endDateTime)}`,
      details: event.description,
      location: event.location,
    });
    
    return `https://calendar.google.com/calendar/render?${params.toString()}`;
  };

  const handleGoogleCalendar = () => {
    setIsGeneratingLink(true);
    const googleUrl = generateGoogleCalendarUrl();
    window.open(googleUrl, '_blank');
    setTimeout(() => setIsGeneratingLink(false), 1000);
  };

  return (
    <div className="bg-gradient-to-r from-green-50 to-blue-50 border border-green-200 rounded-lg p-6 mt-6">
      <div className="text-center mb-4">
        <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-3">
          <Calendar className="w-6 h-6 text-green-600" />
        </div>
        <h3 className="text-lg font-semibold text-gray-900 mb-2">
          Add to Your Calendar
        </h3>
        <p className="text-gray-600 text-sm">
          Don't forget about your consultation! Add it to your Google Calendar now.
        </p>
      </div>

      <div className="space-y-3">
        <div className="text-center text-sm text-gray-700 mb-4">
          <p><strong>Date:</strong> {format(consultationData.date, 'EEEE, MMMM d, yyyy')}</p>
          <p><strong>Time:</strong> {consultationData.time}</p>
          <p><strong>Duration:</strong> 30 minutes</p>
        </div>

        <Button
          onClick={handleGoogleCalendar}
          disabled={isGeneratingLink}
          className="w-full bg-blue-600 hover:bg-blue-700 text-white"
        >
          <ExternalLink className="w-4 h-4 mr-2" />
          Add to Google Calendar
        </Button>
      </div>

      <div className="mt-4 p-3 bg-blue-50 rounded-md">
        <p className="text-xs text-blue-800">
          <strong>Note:</strong> You will receive a confirmation email with the video call link shortly. 
          The calendar event will remind you about the appointment.
        </p>
      </div>
    </div>
  );
};

export default CalendarIntegration;
