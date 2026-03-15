import React, { useEffect, useRef } from 'react';

/**
 * Modal component props
 */
export interface ModalProps {
  /** Whether the modal is open */
  isOpen: boolean;
  /** Callback when modal should close */
  onClose: () => void;
  /** Modal title */
  title?: string;
  /** Modal content */
  children: React.ReactNode;
  /** Whether to close on backdrop click */
  closeOnBackdropClick?: boolean;
  /** Whether to close on escape key */
  closeOnEscape?: boolean;
  /** Custom CSS classes for the modal container */
  className?: string;
  /** Custom CSS classes for the modal content */
  contentClassName?: string;
  /** Modal size */
  size?: 'sm' | 'md' | 'lg' | 'xl';
  /** Footer actions/buttons */
  footer?: React.ReactNode;
  /** Whether to show close button */
  showCloseButton?: boolean;
}

/**
 * Modal Component
 *
 * A reusable modal/dialog component for displaying content in a modal overlay.
 *
 * Features:
 * - Customizable title and content
 * - Optional footer for actions/buttons
 * - Close on backdrop click (optional)
 * - Close on escape key (optional)
 * - Smooth animations
 * - Accessibility features (ARIA labels, focus management)
 * - Multiple size options
 * - Prevents body scroll when open
 *
 * Validates: Requirements 4.8 (Modal/Dialog component)
 *
 * @example
 * ```tsx
 * const [isOpen, setIsOpen] = useState(false);
 *
 * <Modal
 *   isOpen={isOpen}
 *   onClose={() => setIsOpen(false)}
 *   title="Confirm Action"
 *   size="md"
 *   footer={
 *     <>
 *       <button onClick={() => setIsOpen(false)}>Cancel</button>
 *       <button onClick={handleConfirm}>Confirm</button>
 *     </>
 *   }
 * >
 *   <p>Are you sure you want to proceed?</p>
 * </Modal>
 * ```
 */
export const Modal = React.forwardRef<HTMLDivElement, ModalProps>(
  (
    {
      isOpen,
      onClose,
      title,
      children,
      closeOnBackdropClick = true,
      closeOnEscape = true,
      className = '',
      contentClassName = '',
      size = 'md',
      footer,
      showCloseButton = true,
    },
    ref
  ) => {
    const modalRef = useRef<HTMLDivElement>(null);
    const previousActiveElement = useRef<HTMLElement | null>(null);

    // Handle escape key
    useEffect(() => {
      if (!isOpen || !closeOnEscape) return;

      const handleEscape = (e: KeyboardEvent) => {
        if (e.key === 'Escape') {
          onClose();
        }
      };

      document.addEventListener('keydown', handleEscape);
      return () => document.removeEventListener('keydown', handleEscape);
    }, [isOpen, closeOnEscape, onClose]);

    // Handle body scroll and focus management
    useEffect(() => {
      if (isOpen) {
        // Store the currently focused element
        previousActiveElement.current = document.activeElement as HTMLElement;

        // Prevent body scroll
        document.body.style.overflow = 'hidden';

        // Focus the modal
        setTimeout(() => {
          modalRef.current?.focus();
        }, 0);
      } else {
        // Restore body scroll
        document.body.style.overflow = 'unset';

        // Restore focus to previously focused element
        if (previousActiveElement.current) {
          previousActiveElement.current.focus();
        }
      }

      return () => {
        document.body.style.overflow = 'unset';
      };
    }, [isOpen]);

    if (!isOpen) {
      return null;
    }

    // Size classes
    const sizeClasses = {
      sm: 'max-w-sm',
      md: 'max-w-md',
      lg: 'max-w-lg',
      xl: 'max-w-xl',
    };

    const handleBackdropClick = (e: React.MouseEvent<HTMLDivElement>) => {
      if (closeOnBackdropClick && e.target === e.currentTarget) {
        onClose();
      }
    };

    return (
      <div
        className="fixed inset-0 z-50 flex items-center justify-center"
        onClick={handleBackdropClick}
        data-testid="modal-backdrop"
      >
        {/* Backdrop overlay */}
        <div
          className="absolute inset-0 bg-black/50 transition-opacity duration-300"
          aria-hidden="true"
        />

        {/* Modal container */}
        <div
          ref={ref || modalRef}
          role="dialog"
          aria-modal="true"
          aria-labelledby={title ? 'modal-title' : undefined}
          className={`
            relative
            bg-white
            rounded-lg
            shadow-xl
            w-full
            mx-4
            ${sizeClasses[size]}
            max-h-[90vh]
            overflow-y-auto
            animate-in
            fade-in
            zoom-in-95
            duration-300
            ${className}
          `}
          data-testid="modal-content"
        >
          {/* Header */}
          {(title || showCloseButton) && (
            <div className="flex items-center justify-between border-b border-gray-200 px-6 py-4">
              {title && (
                <h2
                  id="modal-title"
                  className="text-lg font-semibold text-gray-900"
                >
                  {title}
                </h2>
              )}
              {showCloseButton && (
                <button
                  onClick={onClose}
                  className={`
                    text-gray-400 hover:text-gray-600
                    focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-dental-700
                    rounded p-1 transition-colors
                    ${!title ? 'ml-auto' : ''}
                  `}
                  aria-label="Close modal"
                  data-testid="modal-close-button"
                >
                  <span className="text-2xl">×</span>
                </button>
              )}
            </div>
          )}

          {/* Content */}
          <div
            className={`px-6 py-4 ${contentClassName}`}
            data-testid="modal-body"
          >
            {children}
          </div>

          {/* Footer */}
          {footer && (
            <div
              className="border-t border-gray-200 px-6 py-4 flex items-center justify-end gap-3"
              data-testid="modal-footer"
            >
              {footer}
            </div>
          )}
        </div>
      </div>
    );
  }
);

Modal.displayName = 'Modal';

export default Modal;
