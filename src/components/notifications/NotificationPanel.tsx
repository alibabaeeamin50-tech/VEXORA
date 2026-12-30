import { formatDistanceToNow } from 'date-fns';
import { faIR } from 'date-fns/locale';
import { 
  Bell, 
  CheckCheck, 
  Trash2, 
  X,
  TrendingUp,
  Shield,
  Wallet as WalletIcon,
  Info,
  AlertCircle,
  CheckCircle
} from 'lucide-react';
import { useNotificationStore } from '../../store/notificationStore';
import type { Notification, NotificationType } from '../../types/notification';

interface NotificationPanelProps {
  isOpen: boolean;
  onClose: () => void;
}

const notificationIcons: Record<NotificationType, typeof Info> = {
  info: Info,
  success: CheckCircle,
  warning: AlertCircle,
  error: AlertCircle,
  trade: TrendingUp,
  kyc: Shield,
  wallet: WalletIcon,
};

export default function NotificationPanel({ isOpen, onClose }: NotificationPanelProps) {
  const { notifications, unreadCount, markAsRead, markAllAsRead, clearAll } = useNotificationStore();

  if (!isOpen) return null;

  const handleNotificationClick = (notification: Notification) => {
    markAsRead(notification.id);
    if (notification.action_url) {
      // Navigate to action URL if needed
      window.location.href = notification.action_url;
    }
  };

  const getNotificationIcon = (type: NotificationType) => {
    const Icon = notificationIcons[type];
    return <Icon size={18} />;
  };

  return (
    <>
      {/* Backdrop */}
      <div 
        className="notification-backdrop"
        onClick={onClose}
        aria-hidden="true"
      />
      
      {/* Panel */}
      <div className="notification-panel">
        <div className="notification-panel-header">
          <div className="notification-panel-title">
            <Bell size={20} />
            <h3>اعلان‌ها</h3>
            {unreadCount > 0 && (
              <span className="notification-badge">{unreadCount}</span>
            )}
          </div>
          
          <div className="notification-panel-actions">
            {notifications.length > 0 && (
              <>
                <button
                  className="icon-button"
                  onClick={markAllAsRead}
                  title="علامت‌گذاری همه به عنوان خوانده شده"
                >
                  <CheckCheck size={18} />
                </button>
                <button
                  className="icon-button"
                  onClick={clearAll}
                  title="پاک کردن همه"
                >
                  <Trash2 size={18} />
                </button>
              </>
            )}
            <button
              className="icon-button"
              onClick={onClose}
              aria-label="بستن"
            >
              <X size={18} />
            </button>
          </div>
        </div>

        <div className="notification-panel-list">
          {notifications.length === 0 ? (
            <div className="notification-empty">
              <Bell size={48} strokeWidth={1} />
              <p>اعلان جدیدی ندارید</p>
            </div>
          ) : (
            notifications.map((notification) => (
              <div
                key={notification.id}
                className={`notification-item ${notification.read ? 'read' : 'unread'}`}
                onClick={() => handleNotificationClick(notification)}
              >
                <div className={`notification-icon notification-icon-${notification.type}`}>
                  {getNotificationIcon(notification.type)}
                </div>
                
                <div className="notification-content">
                  <div className="notification-title">{notification.title}</div>
                  <div className="notification-message">{notification.message}</div>
                  <div className="notification-time">
                    {formatDistanceToNow(new Date(notification.created_at), {
                      addSuffix: true,
                      locale: faIR,
                    })}
                  </div>
                </div>

                {!notification.read && <div className="notification-dot" />}
              </div>
            ))
          )}
        </div>
      </div>
    </>
  );
}
