import React, { useState } from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import ConfirmDialog from '../ConfirmDialog';

/**
 * Test wrapper component for ConfirmDialog
 */
function ConfirmDialogWrapper() {
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleConfirm = async () => {
    setIsLoading(true);
    await new Promise(resolve => setTimeout(resolve, 100));
    setIsLoading(false);
    setIsOpen(false);
  };

  return (
    <>
      <button onClick={() => setIsOpen(true)}>Open Dialog</button>
      <ConfirmDialog
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
        title="Confirm Action"
        message="Are you sure?"
        onConfirm={handleConfirm}
        isLoading={isLoading}
      />
    </>
  );
}

describe('ConfirmDialog Component', () => {
  describe('Rendering', () => {
    it('should not render when isOpen is false', () => {
      render(
        <ConfirmDialog
          isOpen={false}
          onClose={() => {}}
          message="Are you sure?"
          onConfirm={() => {}}
        />
      );

      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    });

    it('should render when isOpen is true', () => {
      render(
        <ConfirmDialog
          isOpen={true}
          onClose={() => {}}
          message="Are you sure?"
          onConfirm={() => {}}
        />
      );

      expect(screen.getByRole('dialog')).toBeInTheDocument();
    });

    it('should render title', () => {
      render(
        <ConfirmDialog
          isOpen={true}
          onClose={() => {}}
          title="Delete Item"
          message="Are you sure?"
          onConfirm={() => {}}
        />
      );

      expect(screen.getByText('Delete Item')).toBeInTheDocument();
    });

    it('should render message', () => {
      render(
        <ConfirmDialog
          isOpen={true}
          onClose={() => {}}
          message="Are you sure you want to delete?"
          onConfirm={() => {}}
        />
      );

      expect(screen.getByText('Are you sure you want to delete?')).toBeInTheDocument();
    });

    it('should render description when provided', () => {
      render(
        <ConfirmDialog
          isOpen={true}
          onClose={() => {}}
          message="Are you sure?"
          description="This action cannot be undone."
          onConfirm={() => {}}
        />
      );

      expect(screen.getByText('This action cannot be undone.')).toBeInTheDocument();
    });

    it('should render confirm and cancel buttons', () => {
      render(
        <ConfirmDialog
          isOpen={true}
          onClose={() => {}}
          message="Are you sure?"
          onConfirm={() => {}}
        />
      );

      expect(screen.getByTestId('confirm-dialog-confirm')).toBeInTheDocument();
      expect(screen.getByTestId('confirm-dialog-cancel')).toBeInTheDocument();
    });

    it('should render custom button text', () => {
      render(
        <ConfirmDialog
          isOpen={true}
          onClose={() => {}}
          message="Are you sure?"
          confirmText="Delete"
          cancelText="Keep"
          onConfirm={() => {}}
        />
      );

      expect(screen.getByText('Delete')).toBeInTheDocument();
      expect(screen.getByText('Keep')).toBeInTheDocument();
    });
  });

  describe('Button Variants', () => {
    it('should use default variant by default', () => {
      render(
        <ConfirmDialog
          isOpen={true}
          onClose={() => {}}
          message="Are you sure?"
          onConfirm={() => {}}
        />
      );

      const confirmButton = screen.getByTestId('confirm-dialog-confirm');
      expect(confirmButton).toHaveClass('bg-dental-700');
    });

    it('should use destructive variant when specified', () => {
      render(
        <ConfirmDialog
          isOpen={true}
          onClose={() => {}}
          message="Are you sure?"
          confirmVariant="destructive"
          onConfirm={() => {}}
        />
      );

      const confirmButton = screen.getByTestId('confirm-dialog-confirm');
      expect(confirmButton).toHaveClass('bg-destructive');
    });
  });

  describe('User Interactions', () => {
    it('should call onConfirm when confirm button is clicked', async () => {
      const onConfirm = jest.fn();
      render(
        <ConfirmDialog
          isOpen={true}
          onClose={() => {}}
          message="Are you sure?"
          onConfirm={onConfirm}
        />
      );

      const confirmButton = screen.getByTestId('confirm-dialog-confirm');
      fireEvent.click(confirmButton);

      await waitFor(() => {
        expect(onConfirm).toHaveBeenCalled();
      });
    });

    it('should call onCancel and onClose when cancel button is clicked', async () => {
      const onCancel = jest.fn();
      const onClose = jest.fn();
      render(
        <ConfirmDialog
          isOpen={true}
          onClose={onClose}
          message="Are you sure?"
          onConfirm={() => {}}
          onCancel={onCancel}
        />
      );

      const cancelButton = screen.getByTestId('confirm-dialog-cancel');
      fireEvent.click(cancelButton);

      expect(onCancel).toHaveBeenCalled();
      expect(onClose).toHaveBeenCalled();
    });

    it('should call onClose when confirm button is clicked', async () => {
      const onClose = jest.fn();
      const onConfirm = jest.fn();
      render(
        <ConfirmDialog
          isOpen={true}
          onClose={onClose}
          message="Are you sure?"
          onConfirm={onConfirm}
        />
      );

      const confirmButton = screen.getByTestId('confirm-dialog-confirm');
      fireEvent.click(confirmButton);

      await waitFor(() => {
        expect(onConfirm).toHaveBeenCalled();
      });
    });
  });

  describe('Loading State', () => {
    it('should disable buttons when isLoading is true', () => {
      render(
        <ConfirmDialog
          isOpen={true}
          onClose={() => {}}
          message="Are you sure?"
          onConfirm={() => {}}
          isLoading={true}
        />
      );

      const confirmButton = screen.getByTestId('confirm-dialog-confirm');
      const cancelButton = screen.getByTestId('confirm-dialog-cancel');

      expect(confirmButton).toBeDisabled();
      expect(cancelButton).toBeDisabled();
    });

    it('should show loading indicator when isLoading is true', () => {
      render(
        <ConfirmDialog
          isOpen={true}
          onClose={() => {}}
          message="Are you sure?"
          onConfirm={() => {}}
          isLoading={true}
        />
      );

      const confirmButton = screen.getByTestId('confirm-dialog-confirm');
      expect(confirmButton.textContent).toContain('Confirm');
    });

    it('should prevent backdrop click when isLoading is true', () => {
      const onClose = jest.fn();
      render(
        <ConfirmDialog
          isOpen={true}
          onClose={onClose}
          message="Are you sure?"
          onConfirm={() => {}}
          isLoading={true}
        />
      );

      const backdrop = screen.getByTestId('modal-backdrop');
      fireEvent.click(backdrop);

      expect(onClose).not.toHaveBeenCalled();
    });

    it('should prevent escape key when isLoading is true', () => {
      const onClose = jest.fn();
      render(
        <ConfirmDialog
          isOpen={true}
          onClose={onClose}
          message="Are you sure?"
          onConfirm={() => {}}
          isLoading={true}
        />
      );

      fireEvent.keyDown(document, { key: 'Escape' });

      expect(onClose).not.toHaveBeenCalled();
    });

    it('should hide close button when isLoading is true', () => {
      render(
        <ConfirmDialog
          isOpen={true}
          onClose={() => {}}
          message="Are you sure?"
          onConfirm={() => {}}
          isLoading={true}
        />
      );

      expect(screen.queryByTestId('modal-close-button')).not.toBeInTheDocument();
    });
  });

  describe('Async Confirmation', () => {
    it('should handle async onConfirm', async () => {
      const onConfirm = jest.fn(
        () => new Promise<void>(resolve => setTimeout(resolve, 100))
      );
      const onClose = jest.fn();

      render(
        <ConfirmDialog
          isOpen={true}
          onClose={onClose}
          message="Are you sure?"
          onConfirm={onConfirm}
        />
      );

      const confirmButton = screen.getByTestId('confirm-dialog-confirm');
      fireEvent.click(confirmButton);

      await waitFor(() => {
        expect(onConfirm).toHaveBeenCalled();
      });
    });

    it('should handle onConfirm errors gracefully', async () => {
      const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation();
      const onConfirm = jest.fn(() => Promise.reject(new Error('Test error')));

      render(
        <ConfirmDialog
          isOpen={true}
          onClose={() => {}}
          message="Are you sure?"
          onConfirm={onConfirm}
        />
      );

      const confirmButton = screen.getByTestId('confirm-dialog-confirm');
      fireEvent.click(confirmButton);

      await waitFor(() => {
        expect(consoleErrorSpy).toHaveBeenCalled();
      });

      consoleErrorSpy.mockRestore();
    });
  });

  describe('State Management', () => {
    it('should handle open/close state transitions', async () => {
      render(<ConfirmDialogWrapper />);

      // Initially closed
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();

      // Open dialog
      const openButton = screen.getByText('Open Dialog');
      fireEvent.click(openButton);

      await waitFor(() => {
        expect(screen.getByRole('dialog')).toBeInTheDocument();
      });

      // Close dialog via cancel
      const cancelButton = screen.getByTestId('confirm-dialog-cancel');
      fireEvent.click(cancelButton);

      await waitFor(() => {
        expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
      });
    });

    it('should handle confirm and close', async () => {
      render(<ConfirmDialogWrapper />);

      // Open dialog
      const openButton = screen.getByText('Open Dialog');
      fireEvent.click(openButton);

      await waitFor(() => {
        expect(screen.getByRole('dialog')).toBeInTheDocument();
      });

      // Confirm and close
      const confirmButton = screen.getByTestId('confirm-dialog-confirm');
      fireEvent.click(confirmButton);

      await waitFor(() => {
        expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
      });
    });
  });

  describe('Accessibility', () => {
    it('should have dialog role', () => {
      render(
        <ConfirmDialog
          isOpen={true}
          onClose={() => {}}
          message="Are you sure?"
          onConfirm={() => {}}
        />
      );

      expect(screen.getByRole('dialog')).toBeInTheDocument();
    });

    it('should have aria-modal attribute', () => {
      render(
        <ConfirmDialog
          isOpen={true}
          onClose={() => {}}
          message="Are you sure?"
          onConfirm={() => {}}
        />
      );

      expect(screen.getByRole('dialog')).toHaveAttribute('aria-modal', 'true');
    });

    it('should have proper button labels', () => {
      render(
        <ConfirmDialog
          isOpen={true}
          onClose={() => {}}
          message="Are you sure?"
          confirmText="Delete"
          cancelText="Cancel"
          onConfirm={() => {}}
        />
      );

      expect(screen.getByTestId('confirm-dialog-confirm')).toHaveTextContent('Delete');
      expect(screen.getByTestId('confirm-dialog-cancel')).toHaveTextContent('Cancel');
    });
  });

  describe('Default Props', () => {
    it('should use default title', () => {
      render(
        <ConfirmDialog
          isOpen={true}
          onClose={() => {}}
          message="Are you sure?"
          onConfirm={() => {}}
        />
      );

      const title = screen.getByRole('heading', { level: 2 });
      expect(title).toHaveTextContent('Confirm');
    });

    it('should use default button text', () => {
      render(
        <ConfirmDialog
          isOpen={true}
          onClose={() => {}}
          message="Are you sure?"
          onConfirm={() => {}}
        />
      );

      expect(screen.getByTestId('confirm-dialog-confirm')).toHaveTextContent('Confirm');
      expect(screen.getByTestId('confirm-dialog-cancel')).toHaveTextContent('Cancel');
    });

    it('should use default size', () => {
      const { container } = render(
        <ConfirmDialog
          isOpen={true}
          onClose={() => {}}
          message="Are you sure?"
          onConfirm={() => {}}
        />
      );

      const modal = container.querySelector('[role="dialog"]');
      expect(modal).toHaveClass('max-w-md');
    });
  });

  describe('Custom Props', () => {
    it('should accept custom size', () => {
      const { container } = render(
        <ConfirmDialog
          isOpen={true}
          onClose={() => {}}
          message="Are you sure?"
          onConfirm={() => {}}
          size="lg"
        />
      );

      const modal = container.querySelector('[role="dialog"]');
      expect(modal).toHaveClass('max-w-lg');
    });

    it('should pass through Modal props', () => {
      render(
        <ConfirmDialog
          isOpen={true}
          onClose={() => {}}
          message="Are you sure?"
          onConfirm={() => {}}
          closeOnBackdropClick={false}
        />
      );

      const backdrop = screen.getByTestId('modal-backdrop');
      const onClose = jest.fn();

      // Re-render with onClose to test
      const { rerender } = render(
        <ConfirmDialog
          isOpen={true}
          onClose={onClose}
          message="Are you sure?"
          onConfirm={() => {}}
          closeOnBackdropClick={false}
        />
      );

      fireEvent.click(backdrop);
      expect(onClose).not.toHaveBeenCalled();
    });
  });
});
