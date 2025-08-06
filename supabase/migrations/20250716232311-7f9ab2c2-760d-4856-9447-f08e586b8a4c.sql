-- Fix foreign key relationships for messaging system
-- Add foreign key constraint from conversation_participants to user_profiles
ALTER TABLE public.conversation_participants 
ADD CONSTRAINT conversation_participants_user_id_fkey 
FOREIGN KEY (user_id) REFERENCES public.user_profiles(id) ON DELETE CASCADE;

-- Add foreign key constraint from conversations to user_profiles
ALTER TABLE public.conversations 
ADD CONSTRAINT conversations_created_by_fkey 
FOREIGN KEY (created_by) REFERENCES public.user_profiles(id) ON DELETE CASCADE;

-- Add foreign key constraint from messages to user_profiles
ALTER TABLE public.messages 
ADD CONSTRAINT messages_sender_id_fkey 
FOREIGN KEY (sender_id) REFERENCES public.user_profiles(id) ON DELETE CASCADE;