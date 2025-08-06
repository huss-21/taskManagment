-- Add some sample tasks for testing the team dashboard
INSERT INTO tasks (title, description, status, priority, assigned_to, created_by, due_date)
VALUES 
  ('Sample Task 1', 'This is a test task to verify the team dashboard works correctly', 'pending', 'high', '3fd40912-7662-40fc-bb8f-fb1f601d8e77', '5225c0f3-7045-46b2-ba9d-fbc38ccdb9c6', '2025-07-20 12:00:00+00'),
  ('Sample Task 2', 'Another test task with different priority', 'in_progress', 'medium', '3fd40912-7662-40fc-bb8f-fb1f601d8e77', '5225c0f3-7045-46b2-ba9d-fbc38ccdb9c6', '2025-07-18 15:30:00+00'),
  ('Completed Task', 'A completed task for stats testing', 'completed', 'low', '3fd40912-7662-40fc-bb8f-fb1f601d8e77', '5225c0f3-7045-46b2-ba9d-fbc38ccdb9c6', '2025-07-15 10:00:00+00');