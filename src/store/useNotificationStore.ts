import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { toast as sonnerToast } from 'sonner';

export type NotificationType = 'success' | 'error' | 'info' | 'warning';

export interface AppNotification {
  id: string;
  title: string;
  description?: string;
  type: NotificationType;
  createdAt: string;
  isRead: boolean;
  link?: string;
}

interface NotificationState {
  notifications: AppNotification[];
  addNotification: (notification: Omit<AppNotification, 'id' | 'createdAt' | 'isRead'>) => void;
  markAsRead: (id: string) => void;
  markAllAsRead: () => void;
  clearAll: () => void;
  unreadCount: () => number;
}

export const useNotificationStore = create<NotificationState>()(
  persist(
    (set, get) => ({
      notifications: [],
      addNotification: (notification) => {
        const newNotif: AppNotification = {
          ...notification,
          id: Math.random().toString(36).substring(2, 9),
          createdAt: new Date().toISOString(),
          isRead: false,
        };
        
        set((state) => ({
          notifications: [newNotif, ...state.notifications].slice(0, 50), // keep last 50
        }));

        // Trigger Sonner toast automatically
        if (notification.type === 'success') {
          sonnerToast.success(notification.title, { description: notification.description });
        } else if (notification.type === 'error') {
          sonnerToast.error(notification.title, { description: notification.description });
        } else if (notification.type === 'warning') {
          sonnerToast.warning(notification.title, { description: notification.description });
        } else {
          sonnerToast.info(notification.title, { description: notification.description });
        }
      },
      markAsRead: (id) =>
        set((state) => ({
          notifications: state.notifications.map((n) =>
            n.id === id ? { ...n, isRead: true } : n
          ),
        })),
      markAllAsRead: () =>
        set((state) => ({
          notifications: state.notifications.map((n) => ({ ...n, isRead: true })),
        })),
      clearAll: () => set({ notifications: [] }),
      unreadCount: () => get().notifications.filter((n) => !n.isRead).length,
    }),
    {
      name: 'smart-portfolio-notifications',
    }
  )
);

// Wrapper that replaces raw `sonner` usage so we don't have to rewrite everything
export const appToast = {
  success: (title: string, description?: string) => useNotificationStore.getState().addNotification({ title, description, type: 'success' }),
  error: (title: string, description?: string) => useNotificationStore.getState().addNotification({ title, description, type: 'error' }),
  info: (title: string, description?: string) => useNotificationStore.getState().addNotification({ title, description, type: 'info' }),
  warning: (title: string, description?: string) => useNotificationStore.getState().addNotification({ title, description, type: 'warning' }),
};
