export type NotificationType = 
  | 'info'
  | 'success'
  | 'warning'
  | 'error'
  | 'trade'
  | 'kyc'
  | 'wallet';

export interface Notification {
  id: string;
  user_id: string;
  type: NotificationType;
  title: string;
  message: string;
  read: boolean;
  created_at: string;
  action_url?: string;
}
