import { useState, useEffect, useCallback } from 'react';
import { toast } from 'sonner';

export interface NotificationData {
  id: string;
  title: string;
  message: string;
  type: 'message' | 'info' | 'warning' | 'error';
  timestamp: number;
  fromUser?: string;
  conversationId?: string;
}

export const useNotifications = () => {
  const [notifications, setNotifications] = useState<NotificationData[]>([]);
  const [audioEnabled, setAudioEnabled] = useState(true);

  // Create audio element for notification sound
  const playNotificationSound = useCallback(() => {
    if (!audioEnabled) return;
    
    try {
      // Create a simple notification sound using Web Audio API
      const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
      const oscillator = audioContext.createOscillator();
      const gainNode = audioContext.createGain();
      
      oscillator.connect(gainNode);
      gainNode.connect(audioContext.destination);
      
      oscillator.frequency.setValueAtTime(800, audioContext.currentTime);
      oscillator.frequency.setValueAtTime(600, audioContext.currentTime + 0.1);
      oscillator.frequency.setValueAtTime(800, audioContext.currentTime + 0.2);
      
      gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.3);
      
      oscillator.start(audioContext.currentTime);
      oscillator.stop(audioContext.currentTime + 0.3);
    } catch (error) {
      console.warn('Could not play notification sound:', error);
    }
  }, [audioEnabled]);

  const showNotification = useCallback((data: Omit<NotificationData, 'id' | 'timestamp'>) => {
    const notification: NotificationData = {
      ...data,
      id: `notification-${Date.now()}-${Math.random()}`,
      timestamp: Date.now()
    };

    // Add to notifications list
    setNotifications(prev => [...prev, notification]);

    // Play sound
    playNotificationSound();

    // Show toast notification
    toast(notification.title, {
      description: notification.message,
      duration: 4000,
      action: notification.fromUser ? {
        label: "Reply",
        onClick: () => {
          // This will be handled by the parent component
          console.log('Reply to message from:', notification.fromUser);
        }
      } : undefined,
    });

    // Auto-remove notification after 5 seconds
    setTimeout(() => {
      setNotifications(prev => prev.filter(n => n.id !== notification.id));
    }, 5000);

    return notification.id;
  }, [playNotificationSound]);

  const removeNotification = useCallback((id: string) => {
    setNotifications(prev => prev.filter(n => n.id !== id));
  }, []);

  const clearAllNotifications = useCallback(() => {
    setNotifications([]);
  }, []);

  const showMessageNotification = useCallback((fromUser: string, message: string, conversationId?: string) => {
    return showNotification({
      title: `New message from ${fromUser}`,
      message: message.length > 100 ? `${message.substring(0, 100)}...` : message,
      type: 'message',
      fromUser,
      conversationId
    });
  }, [showNotification]);

  // Request notification permission on mount
  useEffect(() => {
    if ('Notification' in window && Notification.permission === 'default') {
      Notification.requestPermission();
    }
  }, []);

  return {
    notifications,
    showNotification,
    showMessageNotification,
    removeNotification,
    clearAllNotifications,
    audioEnabled,
    setAudioEnabled
  };
};