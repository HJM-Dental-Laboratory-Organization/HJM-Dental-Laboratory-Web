import React, { useState } from 'react';

export interface AlertProps {
  id?: string;
  type: 'success' | 'error' | 'warning' | 'info';
  title?: string;
  message: string;
  dismissible?: boolean;
  onDismiss?: () => void;
  className?: string;
}

const Alert: React.FC<AlertProps> = ({
  id,
  type,
  title,
  message,
  dismissible = true,
  onDismiss,
  className = '',
}) => {
  const [isVisible, setIsVisible] = useState(true);

  const handleDismiss = () => {
    setIsVisible(false);
    onDismiss?.();
  };

  if (!isVisible) {
    return null;
  }

  const getTypeStyles = () => {
    switch (type) {
      case 'success':
        return {
          bg: 'bg-green-50',
          border: 'border-green-200',
          icon: '✓',
          iconColor: 'text-green-600',
          titleColor: 'text-green-900',
          textColor: 'text-green-800',
          buttonHover: 'hover:bg-green-100',
        };
      case 'error':
        return {
          bg: 'bg-red-50',
          border: 'border-red-200',
          icon: '✕',
          iconColor: 'text-red-600',
          titleColor: 'text-red-900',
          textColor: 'text-red-800',
          buttonHover: 'hover:bg-red-100',
        };
      case 'warning':
        return {
          bg: 'bg-yellow-50',
          border: 'border-yellow-200',
          icon: '⚠',
          iconColor: 'text-yellow-600',
          titleColor: 'text-yellow-900',
          textColor: 'text-yellow-800',
          buttonHover: 'hover:bg-yellow-100',
        };
      case 'info':
        return {
          bg: 'bg-blue-50',
          border: 'border-blue-200',
          icon: 'ℹ',
          iconColor: 'text-blue-600',
          titleColor: 'text-blue-900',
          textColor: 'text-blue-800',
          buttonHover: 'hover:bg-blue-100',
        };
      default:
        return {
          bg: 'bg-gray-50',
          border: 'border-gray-200',
          icon: '•',
          iconColor: 'text-gray-600',
          titleColor: 'text-gray-900',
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
        border-l-4 rounded p-4
        flex items-start gap-3
        ${className}
      `}
      data-testid={`alert-${id || type}`}
    >
      <div className={`flex-shrink-0 text-xl font-bold ${styles.iconColor}`}>
        {styles.icon}
      </div>
      <div className="flex-1">
        {title && (
          <h3 className={`text-sm font-semibold ${styles.titleColor} mb-1`}>
            {title}
          </h3>
        )}
        <p className={`text-sm ${styles.textColor}`}>{message}</p>
      </div>
      {dismissible && (
        <button
          onClick={handleDismiss}
          className={`
            flex-shrink-0 text-gray-400 hover:text-gray-600
            ${styles.buttonHover} rounded p-1 transition-colors
            focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-300
          `}
          aria-label="Dismiss alert"
          data-testid={`alert-dismiss-${id || type}`}
        >
          <span className="text-lg">×</span>
        </button>
      )}
    </div>
  );
};

export default Alert;
