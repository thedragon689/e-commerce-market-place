import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface TrackingEvent {
  id: string;
  status: string;
  description: string;
  location?: string;
  timestamp: string;
  isCompleted: boolean;
}

export interface PackageTracking {
  id: string;
  orderId: string;
  trackingNumber: string;
  carrier: string;
  status: 'pending' | 'picked_up' | 'in_transit' | 'out_for_delivery' | 'delivered' | 'exception';
  events: TrackingEvent[];
  estimatedDelivery: string;
  actualDelivery?: string;
  currentLocation?: string;
  lastUpdated: string;
}

export interface TrackingUpdate {
  trackingNumber: string;
  status: PackageTracking['status'];
  location?: string;
  description: string;
  timestamp: string;
}

interface TrackingStore {
  packages: PackageTracking[];
  
  // Actions
  createTracking: (orderId: string, trackingNumber: string, carrier: string) => PackageTracking;
  updateTracking: (trackingNumber: string, update: TrackingUpdate) => void;
  getTrackingByOrderId: (orderId: string) => PackageTracking | undefined;
  getTrackingByNumber: (trackingNumber: string) => PackageTracking | undefined;
  
  // Simulate real-time updates
  simulateTrackingUpdate: (trackingNumber: string) => void;
  
  // Computed
  getActiveTrackings: () => PackageTracking[];
  getDeliveredTrackings: () => PackageTracking[];
}

export const useTrackingStore = create<TrackingStore>()(
  persist(
    (set, get) => ({
      packages: [],

      createTracking: (orderId, trackingNumber, carrier) => {
        const estimatedDelivery = new Date();
        estimatedDelivery.setDate(estimatedDelivery.getDate() + 3);

        const initialEvents: TrackingEvent[] = [
          {
            id: `event_${Date.now()}_1`,
            status: 'pending',
            description: 'Ordine ricevuto e in elaborazione',
            location: 'Magazzino Nexsite',
            timestamp: new Date().toISOString(),
            isCompleted: true
          }
        ];

        const newTracking: PackageTracking = {
          id: `tracking_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
          orderId,
          trackingNumber,
          carrier,
          status: 'pending',
          events: initialEvents,
          estimatedDelivery: estimatedDelivery.toISOString(),
          lastUpdated: new Date().toISOString()
        };

        set((state) => ({
          packages: [...state.packages, newTracking]
        }));

        return newTracking;
      },

      updateTracking: (trackingNumber, update) => {
        set((state) => ({
          packages: state.packages.map(pkg => {
            if (pkg.trackingNumber === trackingNumber) {
              const newEvent: TrackingEvent = {
                id: `event_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
                status: update.status,
                description: update.description,
                location: update.location,
                timestamp: update.timestamp,
                isCompleted: true
              };

              // Mark previous events as completed
              const updatedEvents = pkg.events.map(event => ({
                ...event,
                isCompleted: true
              }));

              return {
                ...pkg,
                status: update.status,
                events: [...updatedEvents, newEvent],
                currentLocation: update.location,
                lastUpdated: update.timestamp,
                actualDelivery: update.status === 'delivered' ? update.timestamp : pkg.actualDelivery
              };
            }
            return pkg;
          })
        }));
      },

      getTrackingByOrderId: (orderId) => {
        return get().packages.find(pkg => pkg.orderId === orderId);
      },

      getTrackingByNumber: (trackingNumber) => {
        return get().packages.find(pkg => pkg.trackingNumber === trackingNumber);
      },

      simulateTrackingUpdate: (trackingNumber) => {
        const pkg = get().getTrackingByNumber(trackingNumber);
        if (!pkg) return;

        const statuses: PackageTracking['status'][] = ['pending', 'picked_up', 'in_transit', 'out_for_delivery', 'delivered'];
        const currentIndex = statuses.indexOf(pkg.status);
        
        if (currentIndex < statuses.length - 1) {
          const nextStatus = statuses[currentIndex + 1];
          const locations = [
            'Magazzino Nexsite',
            'Centro di smistamento Milano',
            'Centro di smistamento Roma',
            'In consegna nella tua zona',
            'Consegnato'
          ];

          const descriptions = [
            'Ordine ricevuto e in elaborazione',
            'Pacco ritirato dal corriere',
            'Pacco in transito verso la destinazione',
            'Pacco in consegna nella tua zona',
            'Pacco consegnato con successo'
          ];

          const update: TrackingUpdate = {
            trackingNumber,
            status: nextStatus,
            location: locations[currentIndex + 1],
            description: descriptions[currentIndex + 1],
            timestamp: new Date().toISOString()
          };

          get().updateTracking(trackingNumber, update);
        }
      },

      getActiveTrackings: () => {
        return get().packages.filter(pkg => pkg.status !== 'delivered');
      },

      getDeliveredTrackings: () => {
        return get().packages.filter(pkg => pkg.status === 'delivered');
      }
    }),
    {
      name: 'tracking-storage',
      partialize: (state) => ({ packages: state.packages }),
    }
  )
);
