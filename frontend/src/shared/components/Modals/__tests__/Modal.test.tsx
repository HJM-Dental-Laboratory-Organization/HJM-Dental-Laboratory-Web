import React, { useState } from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import Modal from '../Modal';

/**
 * Test wrapper component for Modal
 */
function ModalWrapper() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <button onClick={() => setIsOpen(true)}>Open Modal</button>
      <Modal
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
        title="Test Modal"
        data-testid="test-modal"
      >
        <p>Modal content</p>
      </Modal>
    </>
  );
}

describe('Modal Component', () => {
  describe('Rendering', () => {
    it('should not render when isOpen is false', () => {
      render(
        <Modal isOpen={false} onClose={() => {}}>
          <p>Content</p>
        </Modal>
      );

      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    });

    it('should render when isOpen is true', () => {
      render(
        <Modal isOpen={true} onClose={() => {}}>
          <p>Content</p>
        </Modal>
      );

      expect(screen.getByRole('dialog')).toBeInTheDocument();
    });

    it('should render title when provided', () => {
      render(
        <Modal isOpen={true} onClose={() => {}} title="Test Title">
          <p>Content</p>
        </Modal>
      );

      expect(screen.getByText('Test Title')).toBeInTheDocument();
    });

    it('should render children content', () => {
      render(
        <Modal isOpen={true} onClose={() => {}}>
          <p>Test content</p>
        </Modal>
      );

      expect(screen.getByText('Test content')).toBeInTheDocument();
    });

    it('should render close button by default', () => {
      render(
        <Modal isOpen={true} onClose={() => {}}>
          <p>Content</p>
        </Modal>
      );

      expect(screen.getByTestId('modal-close-button')).toBeInTheDocument();
    });

    it('should not render close button when showCloseButton is false', () => {
      render(
        <Modal isOpen={true} onClose={() => {}} showCloseButton={false}>
          <p>Content</p>
        </Modal>
      );

      expect(screen.queryByTestId('modal-close-button')).not.toBeInTheDocument();
    });

    it('should render footer when provided', () => {
      render(
        <Modal
          isOpen={true}
          onClose={() => {}}
          footer={<button>Action</button>}
        >
          <p>Content</p>
        </Modal>
      );

      expect(screen.getByText('Action')).toBeInTheDocument();
    });
  });

  describe('Size Variants', () => {
    it('should apply sm size class', () => {
      const { container } = render(
        <Modal isOpen={true} onClose={() => {}} size="sm">
          <p>Content</p>
        </Modal>
      );

      const modal = container.querySelector('[role="dialog"]');
      expect(modal).toHaveClass('max-w-sm');
    });

    it('should apply md size class', () => {
      const { container } = render(
        <Modal isOpen={true} onClose={() => {}} size="md">
          <p>Content</p>
        </Modal>
      );

      const modal = container.querySelector('[role="dialog"]');
      expect(modal).toHaveClass('max-w-md');
    });

    it('should apply lg size class', () => {
      const { container } = render(
        <Modal isOpen={true} onClose={() => {}} size="lg">
          <p>Content</p>
        </Modal>
      );

      const modal = container.querySelector('[role="dialog"]');
      expect(modal).toHaveClass('max-w-lg');
    });

    it('should apply xl size class', () => {
      const { container } = render(
        <Modal isOpen={true} onClose={() => {}} size="xl">
          <p>Content</p>
        </Modal>
      );

      const modal = container.querySelector('[role="dialog"]');
      expect(modal).toHaveClass('max-w-xl');
    });
  });

  describe('User Interactions', () => {
    it('should call onClose when close button is clicked', async () => {
      const onClose = jest.fn();
      render(
        <Modal isOpen={true} onClose={onClose}>
          <p>Content</p>
        </Modal>
      );

      const closeButton = screen.getByTestId('modal-close-button');
      fireEvent.click(closeButton);

      expect(onClose).toHaveBeenCalled();
    });

    it('should call onClose when backdrop is clicked', async () => {
      const onClose = jest.fn();
      render(
        <Modal isOpen={true} onClose={onClose} closeOnBackdropClick={true}>
          <p>Content</p>
        </Modal>
      );

      const backdrop = screen.getByTestId('modal-backdrop');
      fireEvent.click(backdrop);

      expect(onClose).toHaveBeenCalled();
    });

    it('should not call onClose when backdrop is clicked if closeOnBackdropClick is false', async () => {
      const onClose = jest.fn();
      render(
        <Modal isOpen={true} onClose={onClose} closeOnBackdropClick={false}>
          <p>Content</p>
        </Modal>
      );

      const backdrop = screen.getByTestId('modal-backdrop');
      fireEvent.click(backdrop);

      expect(onClose).not.toHaveBeenCalled();
    });

    it('should not call onClose when modal content is clicked', async () => {
      const onClose = jest.fn();
      render(
        <Modal isOpen={true} onClose={onClose}>
          <p>Content</p>
        </Modal>
      );

      const content = screen.getByTestId('modal-content');
      fireEvent.click(content);

      expect(onClose).not.toHaveBeenCalled();
    });
  });

  describe('Keyboard Interactions', () => {
    it('should call onClose when Escape key is pressed', async () => {
      const onClose = jest.fn();
      render(
        <Modal isOpen={true} onClose={onClose} closeOnEscape={true}>
          <p>Content</p>
        </Modal>
      );

      fireEvent.keyDown(document, { key: 'Escape' });

      expect(onClose).toHaveBeenCalled();
    });

    it('should not call onClose when Escape key is pressed if closeOnEscape is false', async () => {
      const onClose = jest.fn();
      render(
        <Modal isOpen={true} onClose={onClose} closeOnEscape={false}>
          <p>Content</p>
        </Modal>
      );

      fireEvent.keyDown(document, { key: 'Escape' });

      expect(onClose).not.toHaveBeenCalled();
    });

    it('should not call onClose for other keys', async () => {
      const onClose = jest.fn();
      render(
        <Modal isOpen={true} onClose={onClose}>
          <p>Content</p>
        </Modal>
      );

      fireEvent.keyDown(document, { key: 'Enter' });

      expect(onClose).not.toHaveBeenCalled();
    });
  });

  describe('Body Scroll Management', () => {
    it('should prevent body scroll when modal is open', () => {
      const { rerender } = render(
        <Modal isOpen={true} onClose={() => {}}>
          <p>Content</p>
        </Modal>
      );

      expect(document.body.style.overflow).toBe('hidden');
    });

    it('should restore body scroll when modal is closed', () => {
      const { rerender } = render(
        <Modal isOpen={true} onClose={() => {}}>
          <p>Content</p>
        </Modal>
      );

      expect(document.body.style.overflow).toBe('hidden');

      rerender(
        <Modal isOpen={false} onClose={() => {}}>
          <p>Content</p>
        </Modal>
      );

      expect(document.body.style.overflow).toBe('unset');
    });
  });

  describe('Accessibility', () => {
    it('should have dialog role', () => {
      render(
        <Modal isOpen={true} onClose={() => {}}>
          <p>Content</p>
        </Modal>
      );

      expect(screen.getByRole('dialog')).toBeInTheDocument();
    });

    it('should have aria-modal attribute', () => {
      render(
        <Modal isOpen={true} onClose={() => {}}>
          <p>Content</p>
        </Modal>
      );

      expect(screen.getByRole('dialog')).toHaveAttribute('aria-modal', 'true');
    });

    it('should have aria-labelledby when title is provided', () => {
      render(
        <Modal isOpen={true} onClose={() => {}} title="Test Title">
          <p>Content</p>
        </Modal>
      );

      const dialog = screen.getByRole('dialog');
      expect(dialog).toHaveAttribute('aria-labelledby', 'modal-title');
    });

    it('should have proper aria-label on close button', () => {
      render(
        <Modal isOpen={true} onClose={() => {}}>
          <p>Content</p>
        </Modal>
      );

      const closeButton = screen.getByTestId('modal-close-button');
      expect(closeButton).toHaveAttribute('aria-label', 'Close modal');
    });
  });

  describe('Custom Classes', () => {
    it('should apply custom className to modal container', () => {
      const { container } = render(
        <Modal isOpen={true} onClose={() => {}} className="custom-class">
          <p>Content</p>
        </Modal>
      );

      const modal = container.querySelector('[role="dialog"]');
      expect(modal).toHaveClass('custom-class');
    });

    it('should apply custom contentClassName to modal body', () => {
      render(
        <Modal
          isOpen={true}
          onClose={() => {}}
          contentClassName="custom-content"
        >
          <p>Content</p>
        </Modal>
      );

      const body = screen.getByTestId('modal-body');
      expect(body).toHaveClass('custom-content');
    });
  });

  describe('State Management', () => {
    it('should handle open/close state transitions', async () => {
      render(<ModalWrapper />);

      // Initially closed
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();

      // Open modal
      const openButton = screen.getByText('Open Modal');
      fireEvent.click(openButton);

      await waitFor(() => {
        expect(screen.getByRole('dialog')).toBeInTheDocument();
      });

      // Close modal
      const closeButton = screen.getByTestId('modal-close-button');
      fireEvent.click(closeButton);

      await waitFor(() => {
        expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
      });
    });
  });

  describe('Ref Forwarding', () => {
    it('should forward ref to modal element', () => {
      const ref = React.createRef<HTMLDivElement>();
      render(
        <Modal ref={ref} isOpen={true} onClose={() => {}}>
          <p>Content</p>
        </Modal>
      );

      expect(ref.current).toBeInTheDocument();
      expect(ref.current).toHaveAttribute('role', 'dialog');
    });
  });
});
