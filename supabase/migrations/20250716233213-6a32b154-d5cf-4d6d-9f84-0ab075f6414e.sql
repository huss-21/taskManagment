-- Fix infinite recursion in conversation_participants policies
-- Drop existing problematic policies
DROP POLICY IF EXISTS "Users can view participants in their conversations" ON public.conversation_participants;
DROP POLICY IF EXISTS "Conversation creators can add participants" ON public.conversation_participants;

-- Create security definer function to check conversation access without recursion
CREATE OR REPLACE FUNCTION public.user_can_access_conversation(conversation_id uuid, user_id uuid)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
STABLE
AS $$
BEGIN
  -- Check if user is a participant in the conversation
  RETURN EXISTS (
    SELECT 1 
    FROM public.conversation_participants 
    WHERE conversation_participants.conversation_id = user_can_access_conversation.conversation_id 
    AND conversation_participants.user_id = user_can_access_conversation.user_id
  );
END;
$$;

-- Create new non-recursive policies
CREATE POLICY "Users can view participants in accessible conversations" 
ON public.conversation_participants 
FOR SELECT 
USING (public.user_can_access_conversation(conversation_id, auth.uid()));

CREATE POLICY "Authenticated users can add participants" 
ON public.conversation_participants 
FOR INSERT 
WITH CHECK (auth.uid() IS NOT NULL);

CREATE POLICY "Users can update their own participant records" 
ON public.conversation_participants 
FOR UPDATE 
USING (user_id = auth.uid());

-- Fix conversations policies to avoid recursion
DROP POLICY IF EXISTS "Users can view conversations they participate in" ON public.conversations;

CREATE POLICY "Users can view accessible conversations" 
ON public.conversations 
FOR SELECT 
USING (public.user_can_access_conversation(id, auth.uid()));

-- Ensure messages can be sent properly
DROP POLICY IF EXISTS "Users can send messages to their conversations" ON public.messages;

CREATE POLICY "Users can send messages to accessible conversations" 
ON public.messages 
FOR INSERT 
WITH CHECK (
  auth.uid() = sender_id AND 
  (conversation_id IS NULL OR public.user_can_access_conversation(conversation_id, auth.uid()))
);

-- Ensure messages can be viewed
DROP POLICY IF EXISTS "Users can view messages in their conversations" ON public.messages;

CREATE POLICY "Users can view messages in accessible conversations" 
ON public.messages 
FOR SELECT 
USING (
  conversation_id IS NULL OR 
  public.user_can_access_conversation(conversation_id, auth.uid())
);