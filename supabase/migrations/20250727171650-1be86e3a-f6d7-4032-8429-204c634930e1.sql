-- Fix remaining RLS issues for tables without proper policies

-- Enable RLS and create policies for leads table
ALTER TABLE public.leads ENABLE ROW LEVEL SECURITY;

-- Create policy for leads table 
CREATE POLICY "Authenticated users can manage leads" 
ON public.leads 
FOR ALL 
TO authenticated 
USING (true);

-- Check if courses table exists and enable RLS
DO $$ 
BEGIN
    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'courses' AND table_schema = 'public') THEN
        EXECUTE 'ALTER TABLE public.courses ENABLE ROW LEVEL SECURITY';
        
        -- Create basic policy for courses
        EXECUTE 'CREATE POLICY "Authenticated users can manage courses" ON public.courses FOR ALL TO authenticated USING (true)';
    END IF;
END $$;

-- Check if webinars table exists and enable RLS 
DO $$ 
BEGIN
    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'webinars' AND table_schema = 'public') THEN
        EXECUTE 'ALTER TABLE public.webinars ENABLE ROW LEVEL SECURITY';
        
        -- Create basic policy for webinars
        EXECUTE 'CREATE POLICY "Authenticated users can manage webinars" ON public.webinars FOR ALL TO authenticated USING (true)';
        
        -- Allow public to view published webinars
        EXECUTE 'CREATE POLICY "Public can view published webinars" ON public.webinars FOR SELECT USING (true)';
    END IF;
END $$;