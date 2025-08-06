import React, { useEffect, useState } from 'react';
import { Phone, PhoneOff, Video } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Call } from '@/hooks/useWebRTC';

interface IncomingCallNotificationProps {
  call: Call;
  onAnswer: () => void;
  onReject: () => void;
}

export const IncomingCallNotification: React.FC<IncomingCallNotificationProps> = ({
  call,
  onAnswer,
  onReject
}) => {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    setIsVisible(true);
    
    // Auto-hide after 30 seconds
    const timer = setTimeout(() => {
      onReject();
    }, 30000);

    return () => clearTimeout(timer);
  }, [onReject]);

  const callTypeIcon = call.type === 'video' ? (
    <Video className="h-5 w-5 text-blue-500" />
  ) : (
    <Phone className="h-5 w-5 text-green-500" />
  );

  return (
    <div 
      className={`fixed top-4 right-4 z-50 transition-all duration-300 transform ${
        isVisible ? 'translate-x-0 opacity-100' : 'translate-x-full opacity-0'
      }`}
    >
      <Card className="p-4 shadow-2xl border-2 border-primary/20 bg-background/95 backdrop-blur">
        <div className="flex items-center gap-3 mb-3">
          {callTypeIcon}
          <div className="flex-1">
            <h4 className="font-semibold text-sm">
              Incoming {call.type} call
            </h4>
            <p className="text-xs text-muted-foreground">
              {call.callerName || 'Unknown Caller'}
            </p>
          </div>
          <Avatar className="h-8 w-8">
            <AvatarFallback className="text-xs">
              {call.callerName?.[0]?.toUpperCase() || 'U'}
            </AvatarFallback>
          </Avatar>
        </div>
        
        <div className="flex gap-2">
          <Button
            onClick={onReject}
            size="sm"
            variant="outline"
            className="flex-1 h-8"
          >
            <PhoneOff className="h-3 w-3 mr-1" />
            Decline
          </Button>
          <Button
            onClick={onAnswer}
            size="sm"
            className="flex-1 h-8 bg-green-500 hover:bg-green-600"
          >
            <Phone className="h-3 w-3 mr-1" />
            Answer
          </Button>
        </div>
      </Card>
    </div>
  );
};