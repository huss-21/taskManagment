import { useState, useEffect, useCallback, useRef } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { useNotifications } from '@/hooks/useNotifications';

export interface Message {
  id: string;
  content: string;
  sender_id: string;
  sender_name: string;
  sender_type: string;
  created_at: string;
  conversation_id?: string;
  encrypted_content?: string;
  is_encrypted: boolean;
  message_type: string;
  reply_to_id?: string;
}

export interface Conversation {
  id: string;
  name?: string;
  type: 'direct' | 'group';
  created_by: string;
  created_at: string;
  updated_at: string;
  last_message_at?: string;
  is_encrypted: boolean;
  participants: ConversationParticipant[];
}

export interface ConversationParticipant {
  id: string;
  conversation_id: string;
  user_id: string;
  joined_at: string;
  last_read_at?: string;
  is_admin: boolean;
  user_name?: string;
  user_profile?: any;
}

export interface UserPresence {
  user_id: string;
  status: 'online' | 'away' | 'busy' | 'offline';
  last_seen: string;
  updated_at: string;
}

export interface TypingIndicator {
  id: string;
  conversation_id: string;
  user_id: string;
  started_at: string;
  expires_at: string;
}

export const useMessaging = () => {
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [currentConversation, setCurrentConversation] = useState<Conversation | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [userPresence, setUserPresence] = useState<Record<string, UserPresence>>({});
  const [typingUsers, setTypingUsers] = useState<Record<string, string[]>>({});
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();
  const { showMessageNotification } = useNotifications();
  const previousMessagesRef = useRef<Message[]>([]);

  // Initialize user and presence
  useEffect(() => {
    initializeUser();
    setupPresenceTracking();
  }, []);

  // Set up realtime subscriptions
  useEffect(() => {
    const subscriptions = [
      setupConversationsSubscription(),
      setupMessagesSubscription(),
      setupPresenceSubscription(),
      setupTypingSubscription()
    ];

    return () => {
      subscriptions.forEach(cleanup => cleanup?.());
    };
  }, []);

  const initializeUser = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        const { data: profile } = await supabase
          .from('user_profiles')
          .select('*')
          .eq('id', user.id)
          .single();
        
        setCurrentUser({ ...user, profile });
        await updatePresence('online');
        fetchConversations();
      }
    } catch (error) {
      console.error('Error initializing user:', error);
    }
  };

  const setupPresenceTracking = () => {
    // Update presence when page visibility changes
    const handleVisibilityChange = () => {
      if (document.hidden) {
        updatePresence('away');
      } else {
        updatePresence('online');
      }
    };

    // Update presence before page unload
    const handleBeforeUnload = () => {
      updatePresence('offline');
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('beforeunload', handleBeforeUnload);

    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('beforeunload', handleBeforeUnload);
    };
  };

  const updatePresence = async (status: string) => {
    try {
      await supabase.rpc('update_user_presence', { new_status: status });
    } catch (error) {
      console.error('Error updating presence:', error);
    }
  };

  const fetchConversations = async () => {
    try {
      const { data: conversationsData, error } = await supabase
        .from('conversations')
        .select(`
          *,
          conversation_participants (
            *,
            user_profiles (
              id,
              name,
              avatar_url,
              profile_type
            )
          )
        `)
        .order('last_message_at', { ascending: false, nullsFirst: false });

      if (error) throw error;

      const conversationsWithParticipants = conversationsData?.map(conv => ({
        ...conv,
        type: conv.type as 'direct' | 'group',
        participants: conv.conversation_participants.map((p: any) => ({
          ...p,
          user_name: p.user_profiles?.name,
          user_profile: p.user_profiles
        }))
      })) || [];

      setConversations(conversationsWithParticipants);
    } catch (error) {
      console.error('Error fetching conversations:', error);
      toast({
        title: "Error",
        description: "Failed to load conversations",
        variant: "destructive",
      });
    }
  };

  const fetchMessages = async (conversationId: string) => {
    try {
      const { data, error } = await supabase
        .from('messages')
        .select('*')
        .eq('conversation_id', conversationId)
        .order('created_at', { ascending: true });

      if (error) throw error;
      const fetchedMessages = data || [];
      setMessages(fetchedMessages);
      previousMessagesRef.current = fetchedMessages;
    } catch (error) {
      console.error('Error fetching messages:', error);
      toast({
        title: "Error",
        description: "Failed to load messages",
        variant: "destructive",
      });
    }
  };

  const sendMessage = async (content: string, conversationId?: string) => {
    if (!currentUser || !content.trim()) {
      console.error('Cannot send message: missing user or content');
      return;
    }

    setIsLoading(true);
    try {
      const messageData = {
        content: content.trim(),
        sender_id: currentUser.id,
        sender_name: currentUser.profile?.name || currentUser.email,
        sender_type: currentUser.profile?.profile_type === 'team_leader' ? 'admin' : 'team_member',
        conversation_id: conversationId || null,
        is_encrypted: false, // Disable encryption for now to simplify debugging
        message_type: 'text'
      };

      console.log('Sending message with data:', messageData);

      const { data, error } = await supabase
        .from('messages')
        .insert(messageData)
        .select();

      if (error) {
        console.error('Supabase error:', error);
        throw error;
      }

      console.log('Message sent successfully:', data);

      // Stop typing indicator
      if (conversationId) {
        await stopTyping(conversationId);
      }

      // Refresh conversations to show latest message
      await fetchConversations();
      
      // Fetch latest messages if we have a conversation
      if (conversationId) {
        await fetchMessages(conversationId);
      }

    } catch (error: any) {
      console.error('Error sending message:', error);
      toast({
        title: "Error",
        description: error.message || "Failed to send message",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const createDirectConversation = async (otherUserId: string) => {
    try {
      const { data, error } = await supabase.rpc('create_direct_conversation', {
        other_user_id: otherUserId
      });

      if (error) throw error;
      
      await fetchConversations();
      return data;
    } catch (error) {
      console.error('Error creating conversation:', error);
      toast({
        title: "Error",
        description: "Failed to create conversation",
        variant: "destructive",
      });
    }
  };

  const createGroupConversation = async (name: string, participantIds: string[]) => {
    try {
      const { data: conversation, error: convError } = await supabase
        .from('conversations')
        .insert({
          name,
          type: 'group',
          created_by: currentUser.id
        })
        .select()
        .single();

      if (convError) throw convError;

      // Add participants
      const participants = [
        { conversation_id: conversation.id, user_id: currentUser.id, is_admin: true },
        ...participantIds.map(id => ({
          conversation_id: conversation.id,
          user_id: id,
          is_admin: false
        }))
      ];

      const { error: partError } = await supabase
        .from('conversation_participants')
        .insert(participants);

      if (partError) throw partError;

      await fetchConversations();
      return conversation.id;
    } catch (error) {
      console.error('Error creating group conversation:', error);
      toast({
        title: "Error",
        description: "Failed to create group chat",
        variant: "destructive",
      });
    }
  };

  const startTyping = async (conversationId: string) => {
    try {
      await supabase
        .from('typing_indicators')
        .upsert({
          conversation_id: conversationId,
          user_id: currentUser.id,
          expires_at: new Date(Date.now() + 10000).toISOString()
        });
    } catch (error) {
      console.error('Error starting typing indicator:', error);
    }
  };

  const stopTyping = async (conversationId: string) => {
    try {
      await supabase
        .from('typing_indicators')
        .delete()
        .eq('conversation_id', conversationId)
        .eq('user_id', currentUser.id);
    } catch (error) {
      console.error('Error stopping typing indicator:', error);
    }
  };

  const setupConversationsSubscription = () => {
    const channel = supabase
      .channel('conversations-changes')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'conversations'
        },
        () => {
          fetchConversations();
        }
      )
      .subscribe();

    return () => supabase.removeChannel(channel);
  };

  const setupMessagesSubscription = () => {
    const channel = supabase
      .channel('messages-changes')
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'messages'
        },
        (payload) => {
          const newMessage = payload.new as Message;
          
          // Check if this is a new message not sent by current user
          const isFromOtherUser = newMessage.sender_id !== currentUser?.id;
          const isNewMessage = !previousMessagesRef.current.some(msg => msg.id === newMessage.id);
          
          if (isFromOtherUser && isNewMessage) {
            // Show notification for new message from other users
            showMessageNotification(
              newMessage.sender_name,
              newMessage.content,
              newMessage.conversation_id || undefined
            );
          }
          
          if (currentConversation?.id === newMessage.conversation_id || 
              (!newMessage.conversation_id && !currentConversation)) {
            setMessages(prev => {
              const updatedMessages = [...prev, newMessage];
              previousMessagesRef.current = updatedMessages;
              return updatedMessages;
            });
          }
        }
      )
      .subscribe();

    return () => supabase.removeChannel(channel);
  };

  const setupPresenceSubscription = () => {
    const channel = supabase
      .channel('presence-changes')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'user_presence'
        },
        (payload) => {
          const presence = payload.new as UserPresence;
          setUserPresence(prev => ({
            ...prev,
            [presence.user_id]: presence
          }));
        }
      )
      .subscribe();

    return () => supabase.removeChannel(channel);
  };

  const setupTypingSubscription = () => {
    const channel = supabase
      .channel('typing-changes')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'typing_indicators'
        },
        (payload) => {
          if (payload.eventType === 'INSERT' || payload.eventType === 'UPDATE') {
            const typing = payload.new as TypingIndicator;
            setTypingUsers(prev => ({
              ...prev,
              [typing.conversation_id]: [
                ...(prev[typing.conversation_id] || []).filter(id => id !== typing.user_id),
                typing.user_id
              ]
            }));
          } else if (payload.eventType === 'DELETE') {
            const typing = payload.old as TypingIndicator;
            setTypingUsers(prev => ({
              ...prev,
              [typing.conversation_id]: (prev[typing.conversation_id] || []).filter(id => id !== typing.user_id)
            }));
          }
        }
      )
      .subscribe();

    return () => supabase.removeChannel(channel);
  };

  const selectConversation = useCallback((conversation: Conversation | null) => {
    setCurrentConversation(conversation);
    if (conversation) {
      fetchMessages(conversation.id);
    } else {
      // Legacy team chat
      fetchLegacyMessages();
    }
  }, []);

  const fetchLegacyMessages = async () => {
    try {
      const { data, error } = await supabase
        .from('messages')
        .select('*')
        .is('conversation_id', null)
        .order('created_at', { ascending: true });

      if (error) throw error;
      const fetchedMessages = data || [];
      setMessages(fetchedMessages);
      previousMessagesRef.current = fetchedMessages;
    } catch (error) {
      console.error('Error fetching legacy messages:', error);
    }
  };

  return {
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
    stopTyping,
    updatePresence
  };
};