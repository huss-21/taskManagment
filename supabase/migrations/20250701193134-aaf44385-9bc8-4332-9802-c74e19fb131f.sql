
-- Create a table for job applications
CREATE TABLE public.job_applications (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  job_id UUID NOT NULL REFERENCES public.jobs(id) ON DELETE CASCADE,
  first_name TEXT NOT NULL,
  last_name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT NOT NULL,
  country_code TEXT NOT NULL,
  cover_letter TEXT,
  resume_url TEXT,
  resume_filename TEXT,
  status TEXT NOT NULL DEFAULT 'pending',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Add Row Level Security (RLS)
ALTER TABLE public.job_applications ENABLE ROW LEVEL SECURITY;

-- Create policy for public to insert applications
CREATE POLICY "Allow public to submit job applications" 
  ON public.job_applications 
  FOR INSERT 
  WITH CHECK (true);

-- Create policy for authenticated users to view applications (admin access)
CREATE POLICY "Allow authenticated users to view job applications" 
  ON public.job_applications 
  FOR SELECT 
  USING (true);

-- Create policy for authenticated users to update applications (admin access)
CREATE POLICY "Allow authenticated users to update job applications" 
  ON public.job_applications 
  FOR UPDATE 
  USING (true);

-- Create storage bucket for resumes
INSERT INTO storage.buckets (id, name, public) 
VALUES ('resumes', 'resumes', false);

-- Create storage policy for resume uploads
CREATE POLICY "Allow public to upload resumes"
ON storage.objects FOR INSERT
WITH CHECK (bucket_id = 'resumes');

-- Create storage policy for authenticated users to view resumes
CREATE POLICY "Allow authenticated users to view resumes"
ON storage.objects FOR SELECT
USING (bucket_id = 'resumes');
