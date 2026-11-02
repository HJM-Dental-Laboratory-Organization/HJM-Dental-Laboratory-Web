import React from 'react'
import { useNotification } from '@/context/NotificationContext'
import Toast from './Toast'

export interface ToastContainerProps {
  position?:
    | 'top-left'
    | 'top-center'
    | 'top-right'
    | 'bottom-left'
    | 'bottom-center'
    | 'bottom-right'
  maxToasts?: number
}

const ToastContainer: React.FC<ToastContainerProps> = ({
  position = 'top-right',
  maxToasts = 5,
}) => {
  const { notifications, removeNotification } = useNotification()

  const getPositionClasses = () => {
    switch (position) {
      case 'top-left':
        return 'top-4 left-4'
      case 'top-center':
        return 'top-4 left-1/2 transform -translate-x-1/2'
      case 'top-right':
        return 'top-4 right-4'
      case 'bottom-left':
        return 'bottom-4 left-4'
      case 'bottom-center':
        return 'bottom-4 left-1/2 transform -translate-x-1/2'
      case 'bottom-right':
        return 'bottom-4 right-4'
      default:
        return 'top-4 right-4'
    }
  }

  const visibleNotifications = notifications.slice(0, maxToasts)

  return (
    <div
      className={`
        fixed ${getPositionClasses()}
        z-50 pointer-events-none
      `}
      data-testid="toast-container"
    >
      <div className="flex flex-col gap-2 pointer-events-auto">
        {visibleNotifications.map((notification) => (
          <Toast
            key={notification.id}
            id={notification.id}
            type={notification.type}
            message={notification.message}
            duration={notification.duration}
            onDismiss={() => removeNotification(notification.id)}
          />
        ))}
      </div>
    </div>
  )
}

export default ToastContainer
