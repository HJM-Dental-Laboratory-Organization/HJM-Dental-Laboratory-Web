import React from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import Alert from '../Alert';

describe('Alert Component', () => {
  describe('Rendering', () => {
    it('should render alert with message', () => {
      render(
        <Alert
          type="success"
          message="Operation successful"
        />
      );

      expect(screen.getByText('Operation successful')).toBeInTheDocument();
    });

    it('should render alert with title and message', () => {
      render(
        <Alert
          type="success"
          title="Success"
          message="Operation completed"
        />
      );

      expect(screen.getByText('Success')).toBeInTheDocument();
      expect(screen.getByText('Operation completed')).toBeInTheDocument();
    });

    it('should render with correct role and aria attributes', () => {
      render(
        <Alert
          type="success"
          message="Test message"
        />
      );

      const alert = screen.getByRole('alert');
      expect(alert).toHaveAttribute('aria-live', 'polite');
      expect(alert).toHaveAttribute('aria-atomic', 'true');
    });
  });

  describe('Alert Types', () => {
    const types: Array<'success' | 'error' | 'warning' | 'info'> = [
      'success',
      'error',
      'warning',
      'info',
    ];

    types.forEach((type) => {
      it(`should render ${type} alert with correct styling`, () => {
        const { container } = render(
          <Alert
            type={type}
            message={`${type} message`}
          />
        );

        const alert = container.querySelector('[data-testid="alert-' + type + '"]');
        expect(alert).toBeInTheDocument();
      });
    });
  });

  describe('Dismissible Behavior', () => {
    it('should render dismiss button when dismissible is true', () => {
      render(
        <Alert
          type="success"
          message="Test message"
          dismissible={true}
        />
      );

      const dismissButton = screen.getByLabelText('Dismiss alert');
      expect(dismissButton).toBeInTheDocument();
    });

    it('should not render dismiss button when dismissible is false', () => {
      render(
        <Alert
          type="success"
          message="Test message"
          dismissible={false}
        />
      );

      const dismissButton = screen.queryByLabelText('Dismiss alert');
      expect(dismissButton).not.toBeInTheDocument();
    });

    it('should hide alert when dismiss button is clicked', async () => {
      const user = userEvent.setup();

      const { container } = render(
        <Alert
          id="test-1"
          type="success"
          message="Test message"
          dismissible={true}
        />
      );

      const dismissButton = screen.getByLabelText('Dismiss alert');
      await user.click(dismissButton);

      const alert = container.querySelector('[data-testid="alert-test-1"]');
      expect(alert).not.toBeInTheDocument();
    });

    it('should call onDismiss callback when dismissed', async () => {
      const onDismiss = jest.fn();
      const user = userEvent.setup();

      render(
        <Alert
          type="success"
          message="Test message"
          dismissible={true}
          onDismiss={onDismiss}
        />
      );

      const dismissButton = screen.getByLabelText('Dismiss alert');
      await user.click(dismissButton);

      expect(onDismiss).toHaveBeenCalled();
    });
  });

  describe('Accessibility', () => {
    it('should have accessible dismiss button', () => {
      render(
        <Alert
          type="success"
          message="Test message"
          dismissible={true}
        />
      );

      const dismissButton = screen.getByLabelText('Dismiss alert');
      expect(dismissButton).toHaveAttribute('aria-label', 'Dismiss alert');
    });

    it('should have focus ring on dismiss button', () => {
      const { container } = render(
        <Alert
          type="success"
          message="Test message"
          dismissible={true}
        />
      );

      const dismissButton = container.querySelector('button');
      expect(dismissButton).toHaveClass('focus:outline-none');
      expect(dismissButton).toHaveClass('focus:ring-2');
    });
  });

  describe('Custom Styling', () => {
    it('should apply custom className', () => {
      const { container } = render(
        <Alert
          type="success"
          message="Test message"
          className="custom-class"
        />
      );

      const alert = container.querySelector('.custom-class');
      expect(alert).toBeInTheDocument();
    });
  });

  describe('Edge Cases', () => {
    it('should handle very long messages', () => {
      const longMessage = 'A'.repeat(500);

      render(
        <Alert
          type="success"
          message={longMessage}
        />
      );

      expect(screen.getByText(longMessage)).toBeInTheDocument();
    });

    it('should handle special characters in message', () => {
      const specialMessage = 'Test & <special> "characters"';

      render(
        <Alert
          type="success"
          message={specialMessage}
        />
      );

      expect(screen.getByText(specialMessage)).toBeInTheDocument();
    });

    it('should handle undefined onDismiss', async () => {
      const user = userEvent.setup();

      const { container } = render(
        <Alert
          type="success"
          message="Test message"
          dismissible={true}
          onDismiss={undefined}
        />
      );

      const dismissButton = screen.getByLabelText('Dismiss alert');
      await user.click(dismissButton);

      const alert = container.querySelector('[data-testid="alert-success"]');
      expect(alert).not.toBeInTheDocument();
    });

    it('should render without title', () => {
      render(
        <Alert
          type="success"
          message="Test message"
        />
      );

      expect(screen.getByText('Test message')).toBeInTheDocument();
    });
  });

  describe('Persistent Display', () => {
    it('should remain visible until dismissed', async () => {
      const { container } = render(
        <Alert
          id="test-1"
          type="success"
          message="Persistent message"
          dismissible={true}
        />
      );

      let alert = container.querySelector('[data-testid="alert-test-1"]');
      expect(alert).toBeInTheDocument();

      const dismissButton = screen.getByLabelText('Dismiss alert');
      const user = userEvent.setup();
      await user.click(dismissButton);

      alert = container.querySelector('[data-testid="alert-test-1"]');
      expect(alert).not.toBeInTheDocument();
    });
  });
});
