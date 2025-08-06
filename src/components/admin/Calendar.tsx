
import { useState, useEffect, useRef } from 'react';
import FullCalendar from '@fullcalendar/react';
import dayGridPlugin from '@fullcalendar/daygrid';
import timeGridPlugin from '@fullcalendar/timegrid';
import interactionPlugin from '@fullcalendar/interaction';
import { useConsultationBookings } from '@/hooks/useConsultationBookings';
import { useTasks } from '@/hooks/useTasks';
import { useUserProfile } from '@/hooks/useUserProfile';
import { format, addHours, parseISO } from 'date-fns';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Loader2 } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

const AdminCalendar = () => {
  const calendarRef = useRef(null);
  const { fetchConsultationBookings } = useConsultationBookings();
  const { fetchTasks, fetchTasksByAssignee, fetchCurrentUser } = useTasks();
  const { userProfile, isLeader } = useUserProfile();
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentView, setCurrentView] = useState('dayGridMonth');

  const loadEvents = async () => {
    setLoading(true);
    try {
      console.log('Loading calendar data...');
      
      // Fetch consultation bookings (only team leaders can see these)
      let bookings = [];
      if (isLeader) {
        const { data: bookingsData } = await fetchConsultationBookings();
        bookings = bookingsData || [];
      }
      
      // Fetch tasks with due dates
      let tasks = [];
      if (isLeader) {
        // Team leaders see all tasks
        const { data: tasksData } = await fetchTasks();
        tasks = tasksData || [];
      } else if (userProfile) {
        // Team members see only their tasks
        const { data: tasksData } = await fetchTasksByAssignee(userProfile.id);
        tasks = tasksData || [];
      }
      
      // Create events array
      const calendarEvents = [];
      
      // Add consultation bookings to events (only for team leaders)
      if (isLeader && bookings && Array.isArray(bookings)) {
        console.log('Processing bookings for calendar:', bookings);
        
        bookings.forEach((booking) => {
          if (booking.preferreddate) {
            try {
              // Create a date object from the preferred date
              const startDate = new Date(booking.preferreddate);
              
              // Ensure the date is valid
              if (isNaN(startDate.getTime())) {
                console.warn(`Invalid date for booking ${booking.id}: ${booking.preferreddate}`);
                return;
              }
              
              const endDate = addHours(startDate, 1); // 1 hour duration
              
              console.log(`Processing booking ${booking.id}:`, {
                startDate: startDate.toISOString(),
                endDate: endDate.toISOString(),
                name: `${booking.firstname} ${booking.lastname}`
              });
              
              calendarEvents.push({
                id: `booking-${booking.id}`,
                title: `Meeting: ${booking.firstname} ${booking.lastname}`,
                start: startDate.toISOString(),
                end: endDate.toISOString(),
                allDay: false,
                extendedProps: {
                  type: 'consultation',
                  description: `Company: ${booking.company || 'Not specified'}`,
                  email: booking.email,
                  phone: booking.phone || 'Not provided',
                  status: 'scheduled'
                },
                backgroundColor: '#4f46e5', // indigo
                borderColor: '#4f46e5'
              });
            } catch (err) {
              console.error(`Error processing booking ${booking.id}:`, err, booking);
            }
          } else {
            console.warn(`Booking ${booking.id} has no preferred date`);
          }
        });
      }
      
      // Add tasks with due dates to events
      if (tasks && Array.isArray(tasks)) {
        const tasksWithDueDates = tasks.filter(task => task.due_date);
        
        tasksWithDueDates.forEach((task) => {
          let backgroundColor = '#6b7280'; // gray for default
          
          // Color based on priority
          switch (task.priority) {
            case 'low':
              backgroundColor = '#10b981'; // green
              break;
            case 'medium':
              backgroundColor = '#f59e0b'; // amber
              break;
            case 'high':
              backgroundColor = '#ef4444'; // red
              break;
            case 'urgent':
              backgroundColor = '#7f1d1d'; // dark red
              break;
          }
          
          // If completed, override color
          if (task.status === 'completed') {
            backgroundColor = '#6b7280'; // gray
          }
          
          calendarEvents.push({
            id: `task-${task.id}`,
            title: task.title,
            start: task.due_date,
            allDay: true,
            extendedProps: {
              type: 'task',
              description: task.description || 'No description',
              assignee: task.assignee_name || 'Unassigned',
              status: task.status,
              priority: task.priority
            },
            backgroundColor,
            borderColor: backgroundColor,
            textColor: '#ffffff'
          });
        });
      }
      
      console.log('Calendar events:', calendarEvents);
      setEvents(calendarEvents);
      setLoading(false);
      
    } catch (error) {
      console.error('Error loading calendar data:', error);
      setLoading(false);
    }
  };

  useEffect(() => {
    loadEvents();
    
    // Set up real-time subscription for consultation bookings
    const channel = supabase
      .channel('calendar-bookings')
      .on('postgres_changes', 
        { 
          event: '*', 
          schema: 'public', 
          table: 'consultation_bookings' 
        }, 
        (payload) => {
          console.log('Consultation booking update received:', payload);
          
          // Reload calendar data when bookings change
          loadEvents();
          
          if (payload.eventType === 'INSERT') {
            toast.info('New consultation booking received!');
          } else if (payload.eventType === 'UPDATE') {
            toast.info('A consultation booking was updated');
          } else if (payload.eventType === 'DELETE') {
            toast.info('A consultation booking was cancelled');
          }
        }
      )
      .subscribe();
    
    return () => {
      supabase.removeChannel(channel);
    };
  }, [isLeader, userProfile]);

  const handleEventClick = (info) => {
    const { extendedProps } = info.event;
    let details = '';
    
    if (extendedProps.type === 'consultation') {
      details = `
        Type: Consultation Booking
        Client: ${info.event.title.replace('Meeting: ', '')}
        Company: ${extendedProps.description.replace('Company: ', '')}
        Email: ${extendedProps.email || 'Not provided'}
        Phone: ${extendedProps.phone || 'Not provided'}
        Status: ${extendedProps.status}
        Time: ${format(new Date(info.event.start), 'h:mm a')} - ${format(new Date(info.event.end), 'h:mm a')}
        Date: ${format(new Date(info.event.start), 'MMM dd, yyyy')}
      `;
    } else if (extendedProps.type === 'task') {
      details = `
        Type: Task
        Description: ${extendedProps.description}
        Assignee: ${extendedProps.assignee}
        Status: ${extendedProps.status}
        Priority: ${extendedProps.priority}
        Due: ${format(new Date(info.event.start), 'MMM dd, yyyy')}
      `;
    }
    
    alert(details);
  };

  const handleViewChange = (viewInfo) => {
    setCurrentView(viewInfo.view.type);
  };

  if (loading) {
    return (
      <div className="flex justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <Card className="shadow-md">
      <CardHeader>
        <CardTitle>Calendar</CardTitle>
        <CardDescription>
          {isLeader 
            ? "View scheduled consultations and task due dates" 
            : "View your task due dates"}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="h-[600px]">
          <FullCalendar
            ref={calendarRef}
            plugins={[dayGridPlugin, timeGridPlugin, interactionPlugin]}
            initialView="dayGridMonth"
            headerToolbar={{
              left: 'prev,next today',
              center: 'title',
              right: 'dayGridMonth,timeGridWeek,timeGridDay'
            }}
            events={events}
            eventClick={handleEventClick}
            viewDidMount={handleViewChange}
            height="100%"
            slotMinTime="08:00:00"
            slotMaxTime="18:00:00"
          />
        </div>
      </CardContent>
    </Card>
  );
};

export default AdminCalendar;
