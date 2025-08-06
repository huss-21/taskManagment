import React, { useState } from 'react';
import { MessageCircle, X, Maximize2, Minimize2 } from 'lucide-react';
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useMessaging } from '@/hooks/useMessaging';
import { ConversationList } from './ConversationList';
import { ChatWindow } from './ChatWindow';
import { CreateChatDialog } from './CreateChatDialog';

interface EnhancedMessagingSystemProps {
  isOpen: boolean;
  onToggle: () => void;
}

export const EnhancedMessagingSystem: React.FC<EnhancedMessagingSystemProps> = ({ 
  isOpen, 
  onToggle 
}) => {
  const [isMaximized, setIsMaximized] = useState(false);
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  
  const {
    conversations,
    currentConversation,
    messages,
    userPresence,
    typingUsers,
    currentUser,
    isLoading,
    sendMessage,
    createDirectConversation,
    createGroupConversation,
    selectConversation,
    startTyping,
    stopTyping
  } = useMessaging();

  const handleCreateDirect = async (userId: string) => {
    const conversationId = await createDirectConversation(userId);
    if (conversationId) {
      const conversation = conversations.find(c => c.id === conversationId);
      if (conversation) {
        selectConversation(conversation);
      }
    }
  };

  const handleCreateGroup = async (name: string, userIds: string[]) => {
    const conversationId = await createGroupConversation(name, userIds);
    if (conversationId) {
      const conversation = conversations.find(c => c.id === conversationId);
      if (conversation) {
        selectConversation(conversation);
      }
    }
  };

  const getTypingUsersForCurrentConversation = () => {
    if (!currentConversation) return [];
    return typingUsers[currentConversation.id] || [];
  };

  if (!isOpen || !currentUser) {
    return null;
  }

  const containerClasses = isMaximized 
    ? "fixed inset-4 shadow-2xl z-50" 
    : "fixed bottom-4 right-4 w-[900px] h-[600px] shadow-lg z-50";

  return (
    <>
      <Card className={`${containerClasses} flex flex-col overflow-hidden`}>
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-border bg-background">
          <h2 className="font-semibold">Team Messaging</h2>
          <div className="flex items-center space-x-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setIsMaximized(!isMaximized)}
              className="h-8 w-8 p-0"
            >
              {isMaximized ? (
                <Minimize2 className="h-4 w-4" />
              ) : (
                <Maximize2 className="h-4 w-4" />
              )}
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={onToggle}
              className="h-8 w-8 p-0"
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
        </div>

        {/* Main Content */}
        <div className="flex flex-1 overflow-hidden">
          <ConversationList
            conversations={conversations}
            currentConversation={currentConversation}
            onSelectConversation={selectConversation}
            onCreateChat={() => setShowCreateDialog(true)}
            userPresence={userPresence}
            currentUserId={currentUser.id}
          />
          
          <ChatWindow
            conversation={currentConversation}
            messages={messages}
            currentUserId={currentUser.id}
            onSendMessage={sendMessage}
            onStartTyping={startTyping}
            onStopTyping={stopTyping}
            typingUsers={getTypingUsersForCurrentConversation()}
            userPresence={userPresence}
            isLoading={isLoading}
          />
        </div>
      </Card>

      <CreateChatDialog
        isOpen={showCreateDialog}
        onClose={() => setShowCreateDialog(false)}
        onCreateDirect={handleCreateDirect}
        onCreateGroup={handleCreateGroup}
        currentUserId={currentUser.id}
      />
    </>
  );
};