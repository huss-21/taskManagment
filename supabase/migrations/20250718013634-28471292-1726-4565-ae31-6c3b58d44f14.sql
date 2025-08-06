-- Create calls table for WebRTC calling functionality
CREATE TABLE public.calls (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  conversation_id UUID NOT NULL REFERENCES public.conversations(id) ON DELETE CASCADE,
  caller_id UUID NOT NULL,
  receiver_id UUID,
  type TEXT NOT NULL CHECK (type IN ('voice', 'video')),
  status TEXT NOT NULL DEFAULT 'calling' CHECK (status IN ('calling', 'answered', 'rejected', 'ended', 'missed')),
  started_at TIMESTAMP WITH TIME ZONE,
  ended_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable Row Level Security
ALTER TABLE public.calls ENABLE ROW LEVEL SECURITY;

-- Create policies for calls
CREATE POLICY "Users can view calls they participate in"
ON public.calls
FOR SELECT
USING (
  caller_id = auth.uid() OR 
  receiver_id = auth.uid() OR
  EXISTS (
    SELECT 1 FROM public.conversation_participants cp 
    WHERE cp.conversation_id = calls.conversation_id 
    AND cp.user_id = auth.uid()
  )
);

CREATE POLICY "Users can create calls in conversations they participate in"
ON public.calls
FOR INSERT
WITH CHECK (
  caller_id = auth.uid() AND
  EXISTS (
    SELECT 1 FROM public.conversation_participants cp 
    WHERE cp.conversation_id = calls.conversation_id 
    AND cp.user_id = auth.uid()
  )
);

CREATE POLICY "Users can update calls they participate in"
ON public.calls
FOR UPDATE
USING (
  caller_id = auth.uid() OR 
  receiver_id = auth.uid() OR
  EXISTS (
    SELECT 1 FROM public.conversation_participants cp 
    WHERE cp.conversation_id = calls.conversation_id 
    AND cp.user_id = auth.uid()
  )
);

-- Create trigger for automatic timestamp updates
CREATE TRIGGER update_calls_updated_at
BEFORE UPDATE ON public.calls
FOR EACH ROW
EXECUTE FUNCTION public.update_clients_updated_at();