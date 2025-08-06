-- Create storage bucket for client documents
INSERT INTO storage.buckets (id, name, public) VALUES ('client-documents', 'client-documents', false);

-- Create client_documents table
CREATE TABLE public.client_documents (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  client_id UUID NOT NULL REFERENCES public.clients(id) ON DELETE CASCADE,
  file_name TEXT NOT NULL,
  file_path TEXT NOT NULL,
  file_size BIGINT NOT NULL,
  file_type TEXT NOT NULL,
  uploaded_by TEXT NOT NULL,
  uploaded_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS on client_documents
ALTER TABLE public.client_documents ENABLE ROW LEVEL SECURITY;

-- Create policies for client_documents
CREATE POLICY "Authenticated users can view client documents" 
ON public.client_documents 
FOR SELECT 
USING (true);

CREATE POLICY "Authenticated users can insert client documents" 
ON public.client_documents 
FOR INSERT 
WITH CHECK (true);

CREATE POLICY "Authenticated users can update client documents" 
ON public.client_documents 
FOR UPDATE 
USING (true);

CREATE POLICY "Authenticated users can delete client documents" 
ON public.client_documents 
FOR DELETE 
USING (true);

-- Create storage policies for client documents
CREATE POLICY "Authenticated users can view client documents" 
ON storage.objects 
FOR SELECT 
USING (bucket_id = 'client-documents');

CREATE POLICY "Authenticated users can upload client documents" 
ON storage.objects 
FOR INSERT 
WITH CHECK (bucket_id = 'client-documents');

CREATE POLICY "Authenticated users can update client documents" 
ON storage.objects 
FOR UPDATE 
USING (bucket_id = 'client-documents');

CREATE POLICY "Authenticated users can delete client documents" 
ON storage.objects 
FOR DELETE 
USING (bucket_id = 'client-documents');

-- Create trigger to update updated_at timestamp
CREATE OR REPLACE FUNCTION public.update_client_documents_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_client_documents_updated_at
BEFORE UPDATE ON public.client_documents
FOR EACH ROW
EXECUTE FUNCTION public.update_client_documents_updated_at();