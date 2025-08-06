
import { useEffect, useRef } from 'react';

interface IdleTimerProps {
  timeout: number;
  onTimeout: () => void;
}

const IdleTimer = ({ timeout, onTimeout }: IdleTimerProps) => {
  const timeoutId = useRef<number | null>(null);

  const resetTimer = () => {
    if (timeoutId.current) {
      window.clearTimeout(timeoutId.current);
    }
    
    timeoutId.current = window.setTimeout(() => {
      // Handle idle timeout
      onTimeout();
    }, timeout);
  };

  useEffect(() => {
    // Start the timer
    resetTimer();

    // Reset the timer on user activity
    const handleActivity = () => resetTimer();
    
    // Add event listeners for user activity
    const events = [
      'mousemove', 
      'mousedown', 
      'keypress', 
      'touchmove', 
      'touchstart',
      'scroll'
    ];
    
    events.forEach(event => {
      document.addEventListener(event, handleActivity);
    });

    // Clean up
    return () => {
      if (timeoutId.current) {
        window.clearTimeout(timeoutId.current);
      }
      
      events.forEach(event => {
        document.removeEventListener(event, handleActivity);
      });
    };
  }, [timeout, onTimeout]);

  // This component doesn't render anything
  return null;
};

export default IdleTimer;
