import React, { useEffect, useState } from 'react';
import { useNotification } from '@/context/NotificationContext';

export interface ToastProps {
  id: string;
  type: 'success' | 'error' | 'warning' | 'info';
  message: string;
  duration?: number;
  onDismiss?: () => void;
}

const Toast: React.FC<ToastProps> = ({ id, type, message, duration = 3000, onDismiss }) => {
  const [isExiting, setIsExiting] = useState(false);

  useEffect(() => {
    if (duration > 0) {
      const timer = setTimeout(() => {
        handleDismiss();
      }, duration);

      return () => clearTimeout(timer);
    }
  }, [duration]);

  const handleDismiss = () => {
    setIsExiting(true);
    setTimeout(() => {
      onDismiss?.();
    }, 300);
  };

  const getTypeStyles = () => {
    switch (type) {
      case 'success':
        return {
          bg: 'bg-green-50',
          border: 'border-green-200',
          icon: '✓',
          iconColor: 'text-green-600',
          textColor: 'text-green-800',
          buttonHover: 'hover:bg-green-100',
        };
      case 'error':
        return {
          bg: 'bg-red-50',
          border: 'border-red-200',
          icon: '✕',
          iconColor: 'text-red-600',
          textColor: 'text-red-800',
          buttonHover: 'hover:bg-red-100',
        };
      case 'warning':
        return {
          bg: 'bg-yellow-50',
          border: 'border-yellow-200',
          icon: '⚠',
          iconColor: 'text-yellow-600',
          textColor: 'text-yellow-800',
          buttonHover: 'hover:bg-yellow-100',
        };
      case 'info':
        return {
          bg: 'bg-blue-50',
          border: 'border-blue-200',
          icon: 'ℹ',
          iconColor: 'text-blue-600',
          textColor: 'text-blue-800',
          buttonHover: 'hover:bg-blue-100',
        };
      default:
        return {
          bg: 'bg-gray-50',
          border: 'border-gray-200',
          icon: '•',
          iconColor: 'text-gray-600',
          textColor: 'text-gray-800',
          buttonHover: 'hover:bg-gray-100',
        };
    }
  };

  const styles = getTypeStyles();

  return (
    <div
      role="alert"
      aria-live="polite"
      aria-atomic="true"
      className={`
        ${styles.bg} ${styles.border}
        border rounded-lg p-4 shadow-lg
        flex items-start gap-3
        ${isExiting ? 'slide-out-right' : 'slide-in-right'}
        transition-all duration-300
      `}
      data-testid={`toast-${id}`}
    >
      <div className={`flex-shrink-0 text-lg font-bold ${styles.iconColor}`}>
        {styles.icon}
      </div>
      <div className="flex-1">
        <p className={`text-sm font-medium ${styles.textColor}`}>{message}</p>
      </div>
      <button
        onClick={handleDismiss}
        className={`
          flex-shrink-0 text-gray-400 hover:text-gray-600
          ${styles.buttonHover} rounded p-1 transition-colors
          focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-300
        `}
        aria-label="Dismiss notification"
        data-testid={`toast-dismiss-${id}`}
      >
        <span className="text-lg">×</span>
      </button>
    </div>
  );
};

export default Toast;
