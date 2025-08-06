
import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { CheckCircle, Circle, Clock, User } from 'lucide-react';
import { useUserProfile } from '@/hooks/useUserProfile';

interface ProcessStep {
  id: string;
  step_number: number;
  step_name: string;
  is_completed: boolean;
  completed_at: string | null;
  completed_by: string | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
}

interface ClientProcessTrackerProps {
  clientId: string;
  clientName: string;
}

const ClientProcessTracker = ({ clientId, clientName }: ClientProcessTrackerProps) => {
  const [steps, setSteps] = useState<ProcessStep[]>([]);
  const [loading, setLoading] = useState(true);
  const [updatingStep, setUpdatingStep] = useState<number | null>(null);
  const [noteInputs, setNoteInputs] = useState<{ [key: number]: string }>({});
  const { userProfile } = useUserProfile();

  useEffect(() => {
    fetchProcessSteps();
  }, [clientId]);

  const fetchProcessSteps = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('client_process_steps')
        .select('*')
        .eq('client_id', clientId)
        .order('step_number', { ascending: true });
      
      if (error) throw error;
      
      setSteps(data || []);
    } catch (error: any) {
      console.error('Error fetching process steps:', error);
      toast.error('Failed to load process steps');
    } finally {
      setLoading(false);
    }
  };

  const toggleStepCompletion = async (stepId: string, stepNumber: number, currentStatus: boolean) => {
    if (!userProfile) {
      toast.error('User profile not found');
      return;
    }

    try {
      setUpdatingStep(stepNumber);
      
      const updateData: any = {
        is_completed: !currentStatus,
        completed_by: userProfile.name || 'Admin',
        notes: noteInputs[stepNumber] || null
      };

      if (!currentStatus) {
        updateData.completed_at = new Date().toISOString();
      } else {
        updateData.completed_at = null;
      }

      const { error } = await supabase
        .from('client_process_steps')
        .update(updateData)
        .eq('id', stepId);
      
      if (error) throw error;
      
      toast.success(`Step ${stepNumber} ${!currentStatus ? 'completed' : 'marked as incomplete'}`);
      
      // Clear the note input after successful update
      setNoteInputs(prev => ({ ...prev, [stepNumber]: '' }));
      
      fetchProcessSteps();
    } catch (error: any) {
      console.error('Error updating step:', error);
      if (error.message.includes('Cannot complete step')) {
        toast.error('You must complete previous steps first');
      } else {
        toast.error('Failed to update step: ' + error.message);
      }
    } finally {
      setUpdatingStep(null);
    }
  };

  const handleNoteChange = (stepNumber: number, value: string) => {
    setNoteInputs(prev => ({ ...prev, [stepNumber]: value }));
  };

  if (loading) {
    return (
      <div className="bg-white rounded-lg shadow p-6">
        <h3 className="text-lg font-semibold mb-4">Client Process Tracker</h3>
        <div className="flex justify-center py-4">
          <div className="animate-spin h-6 w-6 border-2 border-primary border-t-transparent rounded-full"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow p-6">
      <h3 className="text-lg font-semibold mb-4">
        Process Tracker for {clientName}
      </h3>
      
      <div className="space-y-4">
        {steps.map((step, index) => {
          const canComplete = index === 0 || steps[index - 1]?.is_completed;
          const isUpdating = updatingStep === step.step_number;
          
          return (
            <div key={step.id} className="border rounded-lg p-4">
              <div className="flex items-start justify-between">
                <div className="flex items-center space-x-3 flex-1">
                  <div className="flex items-center space-x-2">
                    {step.is_completed ? (
                      <CheckCircle className="h-6 w-6 text-green-500" />
                    ) : canComplete ? (
                      <Circle className="h-6 w-6 text-gray-400" />
                    ) : (
                      <Clock className="h-6 w-6 text-orange-400" />
                    )}
                    <span className="font-medium">
                      Step {step.step_number}: {step.step_name}
                    </span>
                  </div>
                  
                  {step.is_completed && (
                    <div className="flex items-center space-x-2 text-sm text-gray-500">
                      <User className="h-4 w-4" />
                      <span>
                        Completed by {step.completed_by} on {' '}
                        {step.completed_at ? new Date(step.completed_at).toLocaleDateString() : 'Unknown'}
                      </span>
                    </div>
                  )}
                </div>
                
                <Button
                  variant={step.is_completed ? "outline" : "default"}
                  size="sm"
                  onClick={() => toggleStepCompletion(step.id, step.step_number, step.is_completed)}
                  disabled={!canComplete || isUpdating}
                  className={step.is_completed ? "text-red-600 hover:text-red-700" : ""}
                >
                  {isUpdating ? (
                    <div className="h-4 w-4 animate-spin border-2 border-current border-t-transparent rounded-full" />
                  ) : step.is_completed ? (
                    'Mark Incomplete'
                  ) : (
                    'Mark Complete'
                  )}
                </Button>
              </div>
              
              {step.notes && (
                <div className="mt-2 p-2 bg-gray-50 rounded text-sm">
                  <strong>Notes:</strong> {step.notes}
                </div>
              )}
              
              {!step.is_completed && canComplete && (
                <div className="mt-3">
                  <Textarea
                    placeholder="Add notes for this step (optional)"
                    value={noteInputs[step.step_number] || ''}
                    onChange={(e) => handleNoteChange(step.step_number, e.target.value)}
                    className="text-sm"
                    rows={2}
                  />
                </div>
              )}
              
              {!canComplete && !step.is_completed && (
                <div className="mt-2 text-sm text-orange-600">
                  Complete previous steps to unlock this step
                </div>
              )}
            </div>
          );
        })}
      </div>
      
      <div className="mt-4 p-3 bg-blue-50 rounded-lg">
        <p className="text-sm text-blue-700">
          <strong>Process Rules:</strong> Steps must be completed in order. 
          You cannot skip ahead to later steps until previous ones are finished.
        </p>
      </div>
    </div>
  );
};

export default ClientProcessTracker;
