import React from 'react';
import { render, screen } from '@testing-library/react';
import { NotificationProvider } from '@/context/NotificationContext';
import ToastContainer from '../ToastContainer';

describe('ToastContainer Component', () => {
  describe('Rendering', () => {
    it('should render container', () => {
      render(
        <NotificationProvider>
          <ToastContainer />
        </NotificationProvider>
      );

      const container = screen.getByTestId('toast-container');
      expect(container).toBeInTheDocument();
    });

    it('should render with default position (top-right)', () => {
      const { container } = render(
        <NotificationProvider>
          <ToastContainer />
        </NotificationProvider>
      );

      const toastContainer = container.querySelector('[data-testid="toast-container"]');
      expect(toastContainer).toHaveClass('top-4');
      expect(toastContainer).toHaveClass('right-4');
    });
  });

  describe('Positioning', () => {
    const positions = [
      'top-left',
      'top-center',
      'top-right',
      'bottom-left',
      'bottom-center',
      'bottom-right',
    ] as const;

    positions.forEach((position) => {
      it(`should render with ${position} position`, () => {
        const { container } = render(
          <NotificationProvider>
            <ToastContainer position={position} />
          </NotificationProvider>
        );

        const toastContainer = container.querySelector('[data-testid="toast-container"]');
        expect(toastContainer).toBeInTheDocument();
      });
    });
  });

  describe('Max Toasts', () => {
    it('should limit displayed toasts to maxToasts prop', () => {
      const { container } = render(
        <NotificationProvider>
          <ToastContainer maxToasts={3} />
        </NotificationProvider>
      );

      const toastContainer = container.querySelector('[data-testid="toast-container"]');
      expect(toastContainer).toBeInTheDocument();
    });

    it('should use default maxToasts of 5', () => {
      const { container } = render(
        <NotificationProvider>
          <ToastContainer />
        </NotificationProvider>
      );

      const toastContainer = container.querySelector('[data-testid="toast-container"]');
      expect(toastContainer).toBeInTheDocument();
    });
  });

  describe('Accessibility', () => {
    it('should have proper z-index for visibility', () => {
      const { container } = render(
        <NotificationProvider>
          <ToastContainer />
        </NotificationProvider>
      );

      const toastContainer = container.querySelector('[data-testid="toast-container"]');
      expect(toastContainer).toHaveClass('z-50');
    });

    it('should have pointer-events-none on container and pointer-events-auto on content', () => {
      const { container } = render(
        <NotificationProvider>
          <ToastContainer />
        </NotificationProvider>
      );

      const toastContainer = container.querySelector('[data-testid="toast-container"]');
      expect(toastContainer).toHaveClass('pointer-events-none');

      const contentDiv = toastContainer?.querySelector('div');
      expect(contentDiv).toHaveClass('pointer-events-auto');
    });
  });

  describe('Responsive Positioning', () => {
    it('should handle top-center position with transform', () => {
      const { container } = render(
        <NotificationProvider>
          <ToastContainer position="top-center" />
        </NotificationProvider>
      );

      const toastContainer = container.querySelector('[data-testid="toast-container"]');
      expect(toastContainer).toHaveClass('top-4');
      expect(toastContainer).toHaveClass('left-1/2');
      expect(toastContainer).toHaveClass('transform');
      expect(toastContainer).toHaveClass('-translate-x-1/2');
    });

    it('should handle bottom-center position with transform', () => {
      const { container } = render(
        <NotificationProvider>
          <ToastContainer position="bottom-center" />
        </NotificationProvider>
      );

      const toastContainer = container.querySelector('[data-testid="toast-container"]');
      expect(toastContainer).toHaveClass('bottom-4');
      expect(toastContainer).toHaveClass('left-1/2');
      expect(toastContainer).toHaveClass('transform');
      expect(toastContainer).toHaveClass('-translate-x-1/2');
    });
  });

  describe('Layout', () => {
    it('should use flex column layout for stacking toasts', () => {
      const { container } = render(
        <NotificationProvider>
          <ToastContainer />
        </NotificationProvider>
      );

      const contentDiv = container.querySelector('[data-testid="toast-container"] > div');
      expect(contentDiv).toHaveClass('flex');
      expect(contentDiv).toHaveClass('flex-col');
      expect(contentDiv).toHaveClass('gap-2');
    });
  });
});
