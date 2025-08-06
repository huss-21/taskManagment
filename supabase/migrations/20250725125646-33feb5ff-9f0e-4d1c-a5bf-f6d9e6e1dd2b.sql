-- Add category column to tasks table for folder organization
ALTER TABLE public.tasks 
ADD COLUMN category text NOT NULL DEFAULT 'General';

-- Add index for better performance on category filtering
CREATE INDEX idx_tasks_category ON public.tasks(category);

-- Add index for priority filtering (for animations)
CREATE INDEX idx_tasks_priority ON public.tasks(priority);