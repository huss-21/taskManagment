import React from 'react';
import { X, MessageCircle, Info, AlertTriangle, AlertCircle } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { NotificationData } from '@/hooks/useNotifications';

interface NotificationBannerProps {
  notifications: NotificationData[];
  onRemove: (id: string) => void;
  onClearAll: () => void;
}

const getNotificationIcon = (type: NotificationData['type']) => {
  switch (type) {
    case 'message':
      return MessageCircle;
    case 'warning':
      return AlertTriangle;
    case 'error':
      return AlertCircle;
    default:
      return Info;
  }
};

const getNotificationColor = (type: NotificationData['type']) => {
  switch (type) {
    case 'message':
      return 'border-blue-500 bg-blue-50 dark:bg-blue-950/20';
    case 'warning':
      return 'border-yellow-500 bg-yellow-50 dark:bg-yellow-950/20';
    case 'error':
      return 'border-red-500 bg-red-50 dark:bg-red-950/20';
    default:
      return 'border-gray-500 bg-gray-50 dark:bg-gray-950/20';
  }
};

export const NotificationBanner: React.FC<NotificationBannerProps> = ({
  notifications,
  onRemove,
  onClearAll
}) => {
  if (notifications.length === 0) return null;

  return (
    <div className="fixed top-4 right-4 z-50 space-y-2 max-w-md">
      {notifications.map((notification) => {
        const Icon = getNotificationIcon(notification.type);
        const colorClass = getNotificationColor(notification.type);
        
        return (
          <Card
            key={notification.id}
            className={`p-4 shadow-lg border-l-4 ${colorClass} animate-slide-in-right`}
          >
            <div className="flex items-start space-x-3">
              <Icon className="h-5 w-5 mt-0.5 flex-shrink-0" />
              <div className="flex-1 min-w-0">
                <h4 className="text-sm font-semibold text-foreground">
                  {notification.title}
                </h4>
                <p className="text-xs text-muted-foreground mt-1">
                  {notification.message}
                </p>
                {notification.fromUser && (
                  <p className="text-xs text-muted-foreground mt-2">
                    From: {notification.fromUser}
                  </p>
                )}
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => onRemove(notification.id)}
                className="h-6 w-6 p-0 flex-shrink-0"
              >
                <X className="h-3 w-3" />
              </Button>
            </div>
          </Card>
        );
      })}
      
      {notifications.length > 1 && (
        <div className="flex justify-end mt-2">
          <Button
            variant="outline"
            size="sm"
            onClick={onClearAll}
            className="text-xs"
          >
            Clear all ({notifications.length})
          </Button>
        </div>
      )}
    </div>
  );
};