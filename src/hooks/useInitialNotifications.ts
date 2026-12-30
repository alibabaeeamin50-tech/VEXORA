import { useEffect } from 'react';
import { useNotificationStore } from '../store/notificationStore';
import { useAuth } from '../features/auth/hooks/useAuth';

export function useInitialNotifications() {
  const { user } = useAuth();
  const addNotification = useNotificationStore((state) => state.addNotification);

  useEffect(() => {
    if (!user) return;

    // Add some sample notifications
    const notifications = [
      {
        user_id: user.id,
        type: 'success' as const,
        title: 'خوش آمدید!',
        message: 'به پلتفرم معاملاتی VEXORA خوش آمدید.',
        read: false,
      },
      {
        user_id: user.id,
        type: 'info' as const,
        title: 'نکته امنیتی',
        message: 'برای امنیت بیشتر حساب خود، احراز هویت را تکمیل کنید.',
        read: false,
        action_url: '/verification',
      },
    ];

    // Add notifications with delay to simulate real-time
    notifications.forEach((notif, index) => {
      setTimeout(() => {
        addNotification(notif);
      }, index * 1000);
    });
  }, [user, addNotification]);
}
