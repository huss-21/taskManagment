import React from 'react';
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { MessageCircle, Users, Plus } from 'lucide-react';
import { Conversation, UserPresence } from '@/hooks/useMessaging';

interface ConversationListProps {
  conversations: Conversation[];
  currentConversation: Conversation | null;
  onSelectConversation: (conversation: Conversation | null) => void;
  onCreateChat: () => void;
  userPresence: Record<string, UserPresence>;
  currentUserId: string;
}

export const ConversationList: React.FC<ConversationListProps> = ({
  conversations,
  currentConversation,
  onSelectConversation,
  onCreateChat,
  userPresence,
  currentUserId
}) => {
  const getConversationName = (conversation: Conversation) => {
    if (conversation.name) return conversation.name;
    
    if (conversation.type === 'direct') {
      const otherParticipant = conversation.participants.find(p => p.user_id !== currentUserId);
      return otherParticipant?.user_name || 'Unknown User';
    }
    
    return 'Group Chat';
  };

  const getConversationAvatar = (conversation: Conversation) => {
    if (conversation.type === 'direct') {
      const otherParticipant = conversation.participants.find(p => p.user_id !== currentUserId);
      return otherParticipant?.user_profile?.avatar_url;
    }
    return null;
  };

  const getPresenceStatus = (conversation: Conversation) => {
    if (conversation.type === 'direct') {
      const otherParticipant = conversation.participants.find(p => p.user_id !== currentUserId);
      if (otherParticipant) {
        return userPresence[otherParticipant.user_id]?.status || 'offline';
      }
    }
    return null;
  };

  const formatLastMessageTime = (timestamp?: string) => {
    if (!timestamp) return '';
    const date = new Date(timestamp);
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    
    if (diff < 24 * 60 * 60 * 1000) {
      return date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
    } else if (diff < 7 * 24 * 60 * 60 * 1000) {
      return date.toLocaleDateString('en-US', { weekday: 'short' });
    } else {
      return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    }
  };

  const getPresenceColor = (status: string) => {
    switch (status) {
      case 'online': return 'bg-green-500';
      case 'away': return 'bg-yellow-500';
      case 'busy': return 'bg-red-500';
      default: return 'bg-gray-400';
    }
  };

  return (
    <div className="w-80 border-r border-border flex flex-col h-full">
      <div className="p-4 border-b border-border">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-semibold text-lg">Messages</h2>
          <Button
            variant="ghost"
            size="sm"
            onClick={onCreateChat}
            className="h-8 w-8 p-0"
          >
            <Plus className="h-4 w-4" />
          </Button>
        </div>
        
        {/* Team Chat Option */}
        <Button
          variant={!currentConversation ? "secondary" : "ghost"}
          className="w-full justify-start mb-2"
          onClick={() => onSelectConversation(null)}
        >
          <MessageCircle className="h-4 w-4 mr-2" />
          Team Chat
          <Badge variant="outline" className="ml-auto">
            All
          </Badge>
        </Button>
      </div>

      <ScrollArea className="flex-1">
        <div className="p-2 space-y-1">
          {conversations.map((conversation) => {
            const isActive = currentConversation?.id === conversation.id;
            const presenceStatus = getPresenceStatus(conversation);
            
            return (
              <Button
                key={conversation.id}
                variant={isActive ? "secondary" : "ghost"}
                className="w-full justify-start p-3 h-auto"
                onClick={() => onSelectConversation(conversation)}
              >
                <div className="flex items-center w-full">
                  <div className="relative mr-3">
                    <Avatar className="h-8 w-8">
                      <AvatarImage src={getConversationAvatar(conversation)} />
                      <AvatarFallback>
                        {conversation.type === 'group' ? (
                          <Users className="h-4 w-4" />
                        ) : (
                          getConversationName(conversation)[0]?.toUpperCase()
                        )}
                      </AvatarFallback>
                    </Avatar>
                    {presenceStatus && conversation.type === 'direct' && (
                      <div
                        className={`absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full border-2 border-background ${getPresenceColor(presenceStatus)}`}
                      />
                    )}
                  </div>
                  
                  <div className="flex-1 text-left min-w-0">
                    <div className="flex items-center justify-between">
                      <span className="font-medium text-sm truncate">
                        {getConversationName(conversation)}
                      </span>
                      {conversation.last_message_at && (
                        <span className="text-xs text-muted-foreground ml-2">
                          {formatLastMessageTime(conversation.last_message_at)}
                        </span>
                      )}
                    </div>
                    
                    <div className="flex items-center justify-between mt-1">
                      <span className="text-xs text-muted-foreground">
                        {conversation.type === 'group' && `${conversation.participants.length} members`}
                        {conversation.type === 'direct' && presenceStatus && (
                          <span className="capitalize">{presenceStatus}</span>
                        )}
                      </span>
                      
                      {conversation.is_encrypted && (
                        <Badge variant="outline" className="text-xs">
                          🔒
                        </Badge>
                      )}
                    </div>
                  </div>
                </div>
              </Button>
            );
          })}
        </div>
      </ScrollArea>
    </div>
  );
};