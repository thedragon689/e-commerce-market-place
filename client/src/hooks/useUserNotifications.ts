import { useState, useEffect } from 'react';

export interface UserNotification {
  id: string;
  title: string;
  message: string;
  type: 'info' | 'success' | 'warning' | 'error';
  read: boolean;
  createdAt: string;
}

export const useUserNotifications = () => {
  const [notifications, setNotifications] = useState<UserNotification[]>([]);

  // Load notifications from localStorage on mount
  useEffect(() => {
    const savedNotifications = localStorage.getItem('user-notifications');
    if (savedNotifications) {
      try {
        setNotifications(JSON.parse(savedNotifications));
      } catch (error) {
        console.error('Error loading user notifications:', error);
      }
    }
  }, []);

  // Save notifications to localStorage whenever they change
  useEffect(() => {
    localStorage.setItem('user-notifications', JSON.stringify(notifications));
  }, [notifications]);

  const addNotification = (notification: Omit<UserNotification, 'id' | 'read' | 'createdAt'>) => {
    const newNotification: UserNotification = {
      ...notification,
      id: `user_notification_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      read: false,
      createdAt: new Date().toISOString(),
    };

    setNotifications(prev => [newNotification, ...prev]);
  };

  const markAsRead = (id: string) => {
    setNotifications(prev =>
      prev.map(notification =>
        notification.id === id ? { ...notification, read: true } : notification
      )
    );
  };

  const markAllAsRead = () => {
    setNotifications(prev =>
      prev.map(notification => ({ ...notification, read: true }))
    );
  };

  const removeNotification = (id: string) => {
    setNotifications(prev => prev.filter(notification => notification.id !== id));
  };

  const clearAllNotifications = () => {
    setNotifications([]);
  };

  // Simulate real-time notifications
  useEffect(() => {
    const interval = setInterval(() => {
      // Simulate occasional notifications
      if (Math.random() < 0.1) { // 10% chance every interval
        const notificationTypes = [
          {
            title: 'Ordine Aggiornato',
            message: 'Il tuo ordine #ORD-123456 è stato spedito!',
            type: 'success' as const
          },
          {
            title: 'Promozione Speciale',
            message: 'Sconto del 20% su tutti i prodotti Apple!',
            type: 'info' as const
          },
          {
            title: 'Prodotto Disponibile',
            message: 'Il prodotto che stavi cercando è ora disponibile.',
            type: 'info' as const
          }
        ];

        const randomNotification = notificationTypes[Math.floor(Math.random() * notificationTypes.length)];
        addNotification(randomNotification);
      }
    }, 30000); // Check every 30 seconds

    return () => clearInterval(interval);
  }, []);

  return {
    notifications,
    addNotification,
    markAsRead,
    markAllAsRead,
    removeNotification,
    clearAllNotifications,
  };
};
