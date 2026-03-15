import React from 'react';
import Modal, { ModalProps } from './Modal';
import { Button } from '../ui/button';

/**
 * ConfirmDialog component props
 */
export interface ConfirmDialogProps
  extends Omit<ModalProps, 'children' | 'footer'> {
  /** Dialog message/content */
  message: string;
  /** Confirmation button text */
  confirmText?: string;
  /** Cancel button text */
  cancelText?: string;
  /** Confirmation button variant */
  confirmVariant?: 'default' | 'destructive';
  /** Callback when confirmed */
  onConfirm: () => void | Promise<void>;
  /** Callback when cancelled */
  onCancel?: () => void;
  /** Whether confirmation is loading */
  isLoading?: boolean;
  /** Optional description text */
  description?: string;
}

/**
 * ConfirmDialog Component
 *
 * A specialized confirmation dialog for delete/confirm operations.
 *
 * Features:
 * - Pre-built confirmation/cancel buttons
 * - Loading state support
 * - Destructive action styling
 * - Optional description text
 * - Keyboard support (Enter to confirm, Escape to cancel)
 * - Accessibility features
 *
 * Validates: Requirements 4.8 (Modal/Dialog component)
 *
 * @example
 * ```tsx
 * const [isOpen, setIsOpen] = useState(false);
 *
 * <ConfirmDialog
 *   isOpen={isOpen}
 *   onClose={() => setIsOpen(false)}
 *   title="Delete Item"
 *   message="Are you sure you want to delete this item? This action cannot be undone."
 *   confirmText="Delete"
 *   confirmVariant="destructive"
 *   onConfirm={async () => {
 *     await deleteItem();
 *     setIsOpen(false);
 *   }}
 * />
 * ```
 */
export const ConfirmDialog = React.forwardRef<HTMLDivElement, ConfirmDialogProps>(
  (
    {
      isOpen,
      onClose,
      title = 'Confirm',
      message,
      confirmText = 'Confirm',
      cancelText = 'Cancel',
      confirmVariant = 'default',
      onConfirm,
      onCancel,
      isLoading = false,
      description,
      size = 'md',
      ...modalProps
    },
    ref
  ) => {
    const handleConfirm = async () => {
      try {
        await onConfirm();
      } catch (error) {
        console.error('Confirmation error:', error);
      }
    };

    const handleCancel = () => {
      onCancel?.();
      onClose();
    };

    return (
      <Modal
        ref={ref}
        isOpen={isOpen}
        onClose={handleCancel}
        title={title}
        size={size}
        showCloseButton={!isLoading}
        closeOnBackdropClick={!isLoading}
        closeOnEscape={!isLoading}
        footer={
          <div className="flex gap-3">
            <Button
              variant="outline"
              onClick={handleCancel}
              disabled={isLoading}
              data-testid="confirm-dialog-cancel"
            >
              {cancelText}
            </Button>
            <Button
              variant={confirmVariant}
              onClick={handleConfirm}
              disabled={isLoading}
              data-testid="confirm-dialog-confirm"
            >
              {isLoading ? (
                <>
                  <span className="inline-block animate-spin mr-2">⟳</span>
                  {confirmText}
                </>
              ) : (
                confirmText
              )}
            </Button>
          </div>
        }
        {...modalProps}
      >
        <div className="space-y-4">
          <p className="text-gray-700">{message}</p>
          {description && (
            <p className="text-sm text-gray-500">{description}</p>
          )}
        </div>
      </Modal>
    );
  }
);

ConfirmDialog.displayName = 'ConfirmDialog';

export default ConfirmDialog;
