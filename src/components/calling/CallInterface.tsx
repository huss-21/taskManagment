import React from 'react';
import { Phone, PhoneOff, Mic, MicOff, Video, VideoOff, PhoneCall } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { useWebRTC, Call, CallStatus } from '@/hooks/useWebRTC';

interface CallInterfaceProps {
  call: Call;
  localVideoRef: React.RefObject<HTMLVideoElement>;
  remoteVideoRef: React.RefObject<HTMLVideoElement>;
  isMuted: boolean;
  isVideoOff: boolean;
  isConnecting: boolean;
  onAnswer: () => void;
  onReject: () => void;
  onEnd: () => void;
  onToggleMute: () => void;
  onToggleVideo: () => void;
}

export const CallInterface: React.FC<CallInterfaceProps> = ({
  call,
  localVideoRef,
  remoteVideoRef,
  isMuted,
  isVideoOff,
  isConnecting,
  onAnswer,
  onReject,
  onEnd,
  onToggleMute,
  onToggleVideo
}) => {
  const getCallStatusText = () => {
    switch (call.status) {
      case 'calling':
        return 'Calling...';
      case 'incoming':
        return 'Incoming call';
      case 'answered':
        return 'Connected';
      default:
        return '';
    }
  };

  const formatCallDuration = () => {
    if (!call.startedAt) return '';
    
    const start = new Date(call.startedAt);
    const now = new Date();
    const diff = Math.floor((now.getTime() - start.getTime()) / 1000);
    
    const minutes = Math.floor(diff / 60);
    const seconds = diff % 60;
    
    return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
  };

  return (
    <div className="fixed inset-0 bg-black/90 z-50 flex items-center justify-center">
      <Card className="w-full max-w-4xl h-full max-h-[90vh] bg-background border-0 overflow-hidden">
        <div className="relative h-full flex flex-col">
          {/* Video Area */}
          <div className="flex-1 relative bg-gray-900">
            {call.type === 'video' && (
              <>
                {/* Remote Video */}
                <video
                  ref={remoteVideoRef}
                  autoPlay
                  playsInline
                  className="w-full h-full object-cover"
                />
                
                {/* Local Video (Picture-in-Picture) */}
                <div className="absolute top-4 right-4 w-32 h-24 bg-gray-800 rounded-lg overflow-hidden border-2 border-white">
                  <video
                    ref={localVideoRef}
                    autoPlay
                    playsInline
                    muted
                    className="w-full h-full object-cover"
                  />
                </div>
              </>
            )}
            
            {call.type === 'voice' && (
              <div className="flex items-center justify-center h-full">
                <div className="text-center">
                  <Avatar className="w-32 h-32 mx-auto mb-4">
                    <AvatarFallback className="text-4xl">
                      {call.callerName[0]?.toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                  <h2 className="text-2xl font-semibold text-white mb-2">
                    {call.callerName}
                  </h2>
                  <p className="text-gray-300">
                    {getCallStatusText()}
                  </p>
                  {call.status === 'answered' && (
                    <p className="text-gray-400 mt-2">
                      {formatCallDuration()}
                    </p>
                  )}
                </div>
              </div>
            )}

            {/* Connection Status */}
            {isConnecting && (
              <div className="absolute top-4 left-4 bg-black/70 text-white px-3 py-1 rounded-full text-sm">
                Connecting...
              </div>
            )}

            {/* Call Status for Video Calls */}
            {call.type === 'video' && (
              <div className="absolute bottom-20 left-4 right-4 text-center">
                <h3 className="text-white text-lg font-medium mb-1">
                  {call.callerName}
                </h3>
                <p className="text-gray-300 text-sm">
                  {getCallStatusText()}
                </p>
                {call.status === 'answered' && (
                  <p className="text-gray-400 text-sm mt-1">
                    {formatCallDuration()}
                  </p>
                )}
              </div>
            )}
          </div>

          {/* Call Controls */}
          <div className="p-6 bg-background">
            <div className="flex items-center justify-center gap-4">
              {call.status === 'incoming' ? (
                <>
                  {/* Incoming Call Controls */}
                  <Button
                    onClick={onReject}
                    size="lg"
                    variant="destructive"
                    className="h-14 w-14 rounded-full p-0"
                  >
                    <PhoneOff className="h-6 w-6" />
                  </Button>
                  
                  <Button
                    onClick={onAnswer}
                    size="lg"
                    className="h-14 w-14 rounded-full p-0 bg-green-500 hover:bg-green-600"
                  >
                    <Phone className="h-6 w-6" />
                  </Button>
                </>
              ) : (
                <>
                  {/* Active Call Controls */}
                  <Button
                    onClick={onToggleMute}
                    size="lg"
                    variant={isMuted ? "destructive" : "secondary"}
                    className="h-12 w-12 rounded-full p-0"
                  >
                    {isMuted ? <MicOff className="h-5 w-5" /> : <Mic className="h-5 w-5" />}
                  </Button>

                  {call.type === 'video' && (
                    <Button
                      onClick={onToggleVideo}
                      size="lg"
                      variant={isVideoOff ? "destructive" : "secondary"}
                      className="h-12 w-12 rounded-full p-0"
                    >
                      {isVideoOff ? <VideoOff className="h-5 w-5" /> : <Video className="h-5 w-5" />}
                    </Button>
                  )}

                  <Button
                    onClick={onEnd}
                    size="lg"
                    variant="destructive"
                    className="h-14 w-14 rounded-full p-0"
                  >
                    <PhoneOff className="h-6 w-6" />
                  </Button>
                </>
              )}
            </div>
          </div>
        </div>
      </Card>
    </div>
  );
};