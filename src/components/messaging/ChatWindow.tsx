import React, { useState, useRef, useEffect } from 'react';
import { Send, Phone, Video, MoreVertical } from 'lucide-react';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Message, Conversation, UserPresence } from '@/hooks/useMessaging';
import { useWebRTC, CallType } from '@/hooks/useWebRTC';
import { CallInterface } from '@/components/calling/CallInterface';
import { IncomingCallNotification } from '@/components/calling/IncomingCallNotification';
import { supabase } from '@/integrations/supabase/client';

interface ChatWindowProps {
  conversation: Conversation | null;
  messages: Message[];
  currentUserId: string;
  onSendMessage: (content: string, conversationId?: string) => void;
  onStartTyping?: (conversationId: string) => void;
  onStopTyping?: (conversationId: string) => void;
  typingUsers: string[];
  userPresence: Record<string, UserPresence>;
  isLoading: boolean;
}

export const ChatWindow: React.FC<ChatWindowProps> = ({
  conversation,
  messages,
  currentUserId,
  onSendMessage,
  onStartTyping,
  onStopTyping,
  typingUsers,
  userPresence,
  isLoading
}) => {
  const [newMessage, setNewMessage] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [incomingCall, setIncomingCall] = useState<any>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const typingTimeoutRef = useRef<NodeJS.Timeout>();

  const {
    currentCall,
    localVideoRef,
    remoteVideoRef,
    isMuted,
    isVideoOff,
    isConnecting,
    startCall,
    answerCall,
    rejectCall,
    endCall,
    toggleMute,
    toggleVideo
  } = useWebRTC();

  // Listen for incoming calls
  useEffect(() => {
    if (!conversation) return;

    const channel = supabase.channel(`conversation-${conversation.id}`);
    
    channel
      .on('broadcast', { event: 'incoming-call' }, (payload) => {
        if (payload.caller !== currentUserId) {
          setIncomingCall({
            id: payload.callId,
            conversationId: conversation.id,
            callerId: payload.caller,
            callerName: payload.callerName,
            type: payload.type,
            status: 'incoming',
            offer: payload.offer
          });
        }
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [conversation, currentUserId]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleInputChange = (value: string) => {
    setNewMessage(value);
    
    if (conversation?.id && onStartTyping && !isTyping) {
      setIsTyping(true);
      onStartTyping(conversation.id);
    }

    // Clear existing timeout
    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }

    // Set new timeout to stop typing
    typingTimeoutRef.current = setTimeout(() => {
      if (conversation?.id && onStopTyping && isTyping) {
        setIsTyping(false);
        onStopTyping(conversation.id);
      }
    }, 3000);
  };

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim()) return;

    onSendMessage(newMessage.trim(), conversation?.id);
    setNewMessage('');
    
    // Stop typing immediately when sending
    if (conversation?.id && onStopTyping && isTyping) {
      setIsTyping(false);
      onStopTyping(conversation.id);
    }
    
    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }
  };

  const handleVoiceCall = async () => {
    if (conversation) {
      const { data: { user } } = await supabase.auth.getUser();
      const { data: userProfile } = await supabase
        .from('user_profiles')
        .select('name')
        .eq('id', user?.id)
        .single();
      
      const otherParticipant = conversation.participants.find(p => p.user_id !== currentUserId);
      const callerName = userProfile?.name || 'Unknown User';
      startCall(conversation.id, 'voice', otherParticipant?.user_name || 'Unknown User', callerName);
    }
  };

  const handleVideoCall = async () => {
    if (conversation) {
      const { data: { user } } = await supabase.auth.getUser();
      const { data: userProfile } = await supabase
        .from('user_profiles')
        .select('name')
        .eq('id', user?.id)
        .single();
      
      const otherParticipant = conversation.participants.find(p => p.user_id !== currentUserId);
      const callerName = userProfile?.name || 'Unknown User';
      startCall(conversation.id, 'video', otherParticipant?.user_name || 'Unknown User', callerName);
    }
  };

  const handleAnswerIncomingCall = () => {
    if (incomingCall) {
      answerCall(incomingCall, incomingCall.offer);
      setIncomingCall(null);
    }
  };

  const handleRejectIncomingCall = () => {
    if (incomingCall) {
      rejectCall(incomingCall);
      setIncomingCall(null);
    }
  };

  const formatTime = (timestamp: string) => {
    return new Date(timestamp).toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const formatDate = (timestamp: string) => {
    const date = new Date(timestamp);
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    if (date.toDateString() === today.toDateString()) {
      return 'Today';
    } else if (date.toDateString() === yesterday.toDateString()) {
      return 'Yesterday';
    } else {
      return date.toLocaleDateString('en-US', { 
        weekday: 'long', 
        year: 'numeric', 
        month: 'long', 
        day: 'numeric' 
      });
    }
  };

  const isOwnMessage = (senderId: string) => {
    return currentUserId === senderId;
  };

  const shouldShowDateSeparator = (currentMessage: Message, previousMessage?: Message) => {
    if (!previousMessage) return true;
    
    const currentDate = new Date(currentMessage.created_at).toDateString();
    const previousDate = new Date(previousMessage.created_at).toDateString();
    
    return currentDate !== previousDate;
  };

  const getConversationTitle = () => {
    if (!conversation) return 'Team Chat';
    
    if (conversation.name) return conversation.name;
    
    if (conversation.type === 'direct') {
      const otherParticipant = conversation.participants.find(p => p.user_id !== currentUserId);
      return otherParticipant?.user_name || 'Unknown User';
    }
    
    return 'Group Chat';
  };

  const getOnlineParticipants = () => {
    if (!conversation) return [];
    
    return conversation.participants.filter(p => 
      p.user_id !== currentUserId && userPresence[p.user_id]?.status === 'online'
    );
  };

  // Show call interface if there's an active call
  if (currentCall) {
    return (
      <CallInterface
        call={currentCall}
        localVideoRef={localVideoRef}
        remoteVideoRef={remoteVideoRef}
        isMuted={isMuted}
        isVideoOff={isVideoOff}
        isConnecting={isConnecting}
        onAnswer={handleAnswerIncomingCall}
        onReject={handleRejectIncomingCall}
        onEnd={endCall}
        onToggleMute={toggleMute}
        onToggleVideo={toggleVideo}
      />
    );
  }

  return (
    <div className="flex-1 flex flex-col h-full">
      {/* Incoming Call Notification */}
      {incomingCall && (
        <IncomingCallNotification
          call={incomingCall}
          onAnswer={handleAnswerIncomingCall}
          onReject={handleRejectIncomingCall}
        />
      )}

      {/* Chat Header */}
      <div className="p-4 border-b border-border flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className="flex flex-col">
            <h3 className="font-semibold">{getConversationTitle()}</h3>
            <div className="flex items-center space-x-2 text-sm text-muted-foreground">
              {conversation && conversation.type === 'direct' && (
                <span className="flex items-center">
                  <div className="w-2 h-2 rounded-full bg-green-500 mr-1" />
                  Online
                </span>
              )}
              {conversation && conversation.type === 'group' && (
                <span>{conversation.participants.length} members</span>
              )}
              {!conversation && (
                <span>Team-wide communication</span>
              )}
            </div>
          </div>
        </div>
        
        <div className="flex items-center space-x-2">
          {conversation && conversation.type === 'direct' && (
            <>
              <Button 
                variant="ghost" 
                size="sm" 
                className="h-8 w-8 p-0"
                onClick={handleVoiceCall}
                disabled={isConnecting}
              >
                <Phone className="h-4 w-4" />
              </Button>
              <Button 
                variant="ghost" 
                size="sm" 
                className="h-8 w-8 p-0"
                onClick={handleVideoCall}
                disabled={isConnecting}
              >
                <Video className="h-4 w-4" />
              </Button>
            </>
          )}
          
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                <MoreVertical className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem>View Profile</DropdownMenuItem>
              <DropdownMenuItem>Search Messages</DropdownMenuItem>
              {conversation && conversation.type === 'group' && (
                <DropdownMenuItem>Add Members</DropdownMenuItem>
              )}
              <DropdownMenuItem className="text-destructive">
                {conversation ? 'Leave Chat' : 'Clear History'}
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      {/* Messages */}
      <ScrollArea className="flex-1 p-4">
        <div className="space-y-4">
          {messages.map((message, index) => {
            const previousMessage = index > 0 ? messages[index - 1] : undefined;
            const showDateSeparator = shouldShowDateSeparator(message, previousMessage);
            
            return (
              <div key={message.id}>
                {showDateSeparator && (
                  <div className="flex items-center justify-center my-4">
                    <div className="bg-muted px-3 py-1 rounded-full text-sm text-muted-foreground">
                      {formatDate(message.created_at)}
                    </div>
                  </div>
                )}
                
                <div
                  className={`flex ${isOwnMessage(message.sender_id) ? 'justify-end' : 'justify-start'}`}
                >
                  <div className={`flex items-start space-x-2 max-w-[70%] ${isOwnMessage(message.sender_id) ? 'flex-row-reverse space-x-reverse' : ''}`}>
                    {!isOwnMessage(message.sender_id) && (
                      <Avatar className="h-8 w-8 mt-1">
                        <AvatarFallback>
                          {message.sender_name[0]?.toUpperCase()}
                        </AvatarFallback>
                      </Avatar>
                    )}
                    
                    <div
                      className={`rounded-2xl p-3 ${
                        isOwnMessage(message.sender_id)
                          ? 'bg-primary text-primary-foreground'
                          : 'bg-muted'
                      }`}
                    >
                      {!isOwnMessage(message.sender_id) && (
                        <div className="flex items-center gap-2 mb-1">
                          <span className="text-xs font-medium">{message.sender_name}</span>
                          <Badge
                            variant={message.sender_type === 'admin' ? 'default' : 'secondary'}
                            className="text-xs px-1 py-0"
                          >
                            {message.sender_type === 'admin' ? 'Admin' : 'Team'}
                          </Badge>
                        </div>
                      )}
                      
                      <p className="text-sm leading-relaxed">{message.content}</p>
                      
                      <div className="flex items-center justify-between mt-1">
                        <span className="text-xs opacity-70">
                          {formatTime(message.created_at)}
                        </span>
                        {message.is_encrypted && (
                          <span className="text-xs opacity-70 ml-2">🔒</span>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
          
          {/* Typing Indicators */}
          {typingUsers.length > 0 && (
            <div className="flex justify-start">
              <div className="bg-muted rounded-2xl p-3 max-w-[70%]">
                <div className="flex items-center space-x-1">
                  <span className="text-sm text-muted-foreground">
                    {typingUsers.length === 1 
                      ? `Someone is typing...`
                      : `${typingUsers.length} people are typing...`
                    }
                  </span>
                  <div className="flex space-x-1">
                    <div className="w-1 h-1 bg-muted-foreground rounded-full animate-bounce" />
                    <div className="w-1 h-1 bg-muted-foreground rounded-full animate-bounce delay-100" />
                    <div className="w-1 h-1 bg-muted-foreground rounded-full animate-bounce delay-200" />
                  </div>
                </div>
              </div>
            </div>
          )}
          
          <div ref={messagesEndRef} />
        </div>
      </ScrollArea>

      {/* Message Input */}
      <div className="p-4 border-t border-border">
        <form onSubmit={handleSendMessage} className="flex gap-2">
          <Input
            value={newMessage}
            onChange={(e) => handleInputChange(e.target.value)}
            placeholder={`Message ${getConversationTitle().toLowerCase()}...`}
            disabled={isLoading}
            className="flex-1"
          />
          <Button 
            type="submit" 
            disabled={isLoading || !newMessage.trim()} 
            size="sm"
          >
            <Send className="h-4 w-4" />
          </Button>
        </form>
      </div>
    </div>
  );
};