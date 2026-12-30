import { useCallback, useRef } from 'react';
import { toast } from 'sonner';

export type NotificationSound = 'default' | 'success' | 'warning' | 'error' | 'silent';

interface NotificationOptions {
  sound?: NotificationSound;
  duration?: number;
}

export function useNotification() {
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const playSound = useCallback((sound: NotificationSound = 'default') => {
    if (sound === 'silent') return;

    try {
      // Create audio element if it doesn't exist
      if (!audioRef.current) {
        audioRef.current = new Audio('/notification.mp3');
        audioRef.current.volume = 0.5;
      }

      // Play sound
      audioRef.current.currentTime = 0;
      audioRef.current.play().catch((error) => {
        console.warn('Failed to play notification sound:', error);
      });
    } catch (error) {
      console.warn('Audio playback not supported:', error);
    }
  }, []);

  const notify = useCallback((
    message: string,
    options: NotificationOptions = {}
  ) => {
    const { sound = 'default', duration = 4000 } = options;
    
    playSound(sound);
    toast.info(message, { duration });
  }, [playSound]);

  const success = useCallback((
    message: string,
    options: NotificationOptions = {}
  ) => {
    const { sound = 'success', duration = 4000 } = options;
    
    playSound(sound);
    toast.success(message, { duration });
  }, [playSound]);

  const warning = useCallback((
    message: string,
    options: NotificationOptions = {}
  ) => {
    const { sound = 'warning', duration = 4000 } = options;
    
    playSound(sound);
    toast.warning(message, { duration });
  }, [playSound]);

  const error = useCallback((
    message: string,
    options: NotificationOptions = {}
  ) => {
    const { sound = 'error', duration = 4000 } = options;
    
    playSound(sound);
    toast.error(message, { duration });
  }, [playSound]);

  return {
    notify,
    success,
    warning,
    error,
    playSound,
  };
}
