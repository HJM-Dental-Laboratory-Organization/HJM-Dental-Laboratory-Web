import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import Toast from '../Toast';

describe('Toast Component', () => {
  describe('Rendering', () => {
    it('should render toast with message', () => {
      render(
        <Toast
          id="test-1"
          type="success"
          message="Operation successful"
        />
      );

      expect(screen.getByText('Operation successful')).toBeInTheDocument();
    });

    it('should render with correct role and aria attributes', () => {
      render(
        <Toast
          id="test-1"
          type="success"
          message="Test message"
        />
      );

      const alert = screen.getByRole('alert');
      expect(alert).toHaveAttribute('aria-live', 'polite');
      expect(alert).toHaveAttribute('aria-atomic', 'true');
    });

    it('should render dismiss button', () => {
      render(
        <Toast
          id="test-1"
          type="success"
          message="Test message"
        />
      );

      const dismissButton = screen.getByLabelText('Dismiss notification');
      expect(dismissButton).toBeInTheDocument();
    });
  });

  describe('Toast Types', () => {
    const types: Array<'success' | 'error' | 'warning' | 'info'> = [
      'success',
      'error',
      'warning',
      'info',
    ];

    types.forEach((type) => {
      it(`should render ${type} toast with correct styling`, () => {
        const { container } = render(
          <Toast
            id={`test-${type}`}
            type={type}
            message={`${type} message`}
          />
        );

        const toast = container.querySelector('[data-testid="toast-test-' + type + '"]');
        expect(toast).toBeInTheDocument();
      });
    });
  });

  describe('Auto-dismiss', () => {
    it('should auto-dismiss after default duration', async () => {
      jest.useFakeTimers();
      const onDismiss = jest.fn();

      render(
        <Toast
          id="test-1"
          type="success"
          message="Test message"
          duration={3000}
          onDismiss={onDismiss}
        />
      );

      jest.advanceTimersByTime(3300);

      await waitFor(() => {
        expect(onDismiss).toHaveBeenCalled();
      });

      jest.useRealTimers();
    });

    it('should auto-dismiss after custom duration', async () => {
      jest.useFakeTimers();
      const onDismiss = jest.fn();

      render(
        <Toast
          id="test-1"
          type="success"
          message="Test message"
          duration={1000}
          onDismiss={onDismiss}
        />
      );

      jest.advanceTimersByTime(1300);

      await waitFor(() => {
        expect(onDismiss).toHaveBeenCalled();
      });

      jest.useRealTimers();
    });

    it('should not auto-dismiss when duration is 0', async () => {
      jest.useFakeTimers();
      const onDismiss = jest.fn();

      render(
        <Toast
          id="test-1"
          type="success"
          message="Test message"
          duration={0}
          onDismiss={onDismiss}
        />
      );

      jest.advanceTimersByTime(10000);

      expect(onDismiss).not.toHaveBeenCalled();

      jest.useRealTimers();
    });
  });

  describe('Manual Dismiss', () => {
    it('should call onDismiss when dismiss button is clicked', async () => {
      const onDismiss = jest.fn();
      const user = userEvent.setup();

      render(
        <Toast
          id="test-1"
          type="success"
          message="Test message"
          onDismiss={onDismiss}
        />
      );

      const dismissButton = screen.getByLabelText('Dismiss notification');
      await user.click(dismissButton);

      await waitFor(() => {
        expect(onDismiss).toHaveBeenCalled();
      });
    });

    it('should apply exit animation before calling onDismiss', async () => {
      const onDismiss = jest.fn();
      const user = userEvent.setup();

      const { container } = render(
        <Toast
          id="test-1"
          type="success"
          message="Test message"
          onDismiss={onDismiss}
        />
      );

      const dismissButton = screen.getByLabelText('Dismiss notification');
      await user.click(dismissButton);

      const toast = container.querySelector('[data-testid="toast-test-1"]');
      expect(toast).toHaveClass('slide-out-right');
    });
  });

  describe('Accessibility', () => {
    it('should have accessible dismiss button', () => {
      render(
        <Toast
          id="test-1"
          type="success"
          message="Test message"
        />
      );

      const dismissButton = screen.getByLabelText('Dismiss notification');
      expect(dismissButton).toHaveAttribute('aria-label', 'Dismiss notification');
    });

    it('should have focus ring on dismiss button', () => {
      const { container } = render(
        <Toast
          id="test-1"
          type="success"
          message="Test message"
        />
      );

      const dismissButton = container.querySelector('button');
      expect(dismissButton).toHaveClass('focus:outline-none');
      expect(dismissButton).toHaveClass('focus:ring-2');
    });
  });

  describe('Edge Cases', () => {
    it('should handle very long messages', () => {
      const longMessage = 'A'.repeat(500);

      render(
        <Toast
          id="test-1"
          type="success"
          message={longMessage}
        />
      );

      expect(screen.getByText(longMessage)).toBeInTheDocument();
    });

    it('should handle special characters in message', () => {
      const specialMessage = 'Test & <special> "characters"';

      render(
        <Toast
          id="test-1"
          type="success"
          message={specialMessage}
        />
      );

      expect(screen.getByText(specialMessage)).toBeInTheDocument();
    });

    it('should handle undefined onDismiss', async () => {
      const user = userEvent.setup();

      render(
        <Toast
          id="test-1"
          type="success"
          message="Test message"
          onDismiss={undefined}
        />
      );

      const dismissButton = screen.getByLabelText('Dismiss notification');
      await user.click(dismissButton);

      expect(dismissButton).toBeInTheDocument();
    });
  });
});
