import { useEffect } from 'react';
import { useTrackingStore } from '../store/tracking';
import { useUserNotifications } from './useUserNotifications';

export const useTrackingUpdates = () => {
  const { packages, simulateTrackingUpdate } = useTrackingStore();
  const { addNotification } = useUserNotifications();

  useEffect(() => {
    const interval = setInterval(() => {
      // Simulate tracking updates for active packages
      packages.forEach(pkg => {
        if (pkg.status !== 'delivered' && Math.random() < 0.1) { // 10% chance
          const oldStatus = pkg.status;
          simulateTrackingUpdate(pkg.trackingNumber);
          
          // Add notification for status change
          const statusMessages = {
            'picked_up': 'Il tuo pacco è stato ritirato dal corriere',
            'in_transit': 'Il tuo pacco è in transito verso la destinazione',
            'out_for_delivery': 'Il tuo pacco è in consegna nella tua zona',
            'delivered': 'Il tuo pacco è stato consegnato con successo!'
          };

          if (oldStatus !== pkg.status && statusMessages[pkg.status as keyof typeof statusMessages]) {
            addNotification({
              title: 'Aggiornamento Tracking',
              message: statusMessages[pkg.status as keyof typeof statusMessages],
              type: 'info'
            });
          }
        }
      });
    }, 30000); // Check every 30 seconds

    return () => clearInterval(interval);
  }, [packages, simulateTrackingUpdate, addNotification]);
};
