import React from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Button } from '../button';

describe('Button Component', () => {
  describe('Rendering', () => {
    it('should render button with text', () => {
      render(<Button>Click me</Button>);
      expect(screen.getByRole('button', { name: /click me/i })).toBeInTheDocument();
    });

    it('should render button with children', () => {
      render(
        <Button>
          <span>Icon</span>
          <span>Text</span>
        </Button>
      );
      expect(screen.getByRole('button')).toBeInTheDocument();
      expect(screen.getByText('Icon')).toBeInTheDocument();
      expect(screen.getByText('Text')).toBeInTheDocument();
    });

    it('should render with correct type attribute', () => {
      render(<Button type="submit">Submit</Button>);
      expect(screen.getByRole('button')).toHaveAttribute('type', 'submit');
    });
  });

  describe('Variants', () => {
    const variants = ['default', 'destructive', 'outline', 'secondary', 'ghost', 'link', 'teal'] as const;

    variants.forEach((variant) => {
      it(`should render ${variant} variant`, () => {
        const { container } = render(<Button variant={variant}>Button</Button>);
        const button = container.querySelector('button');
        expect(button).toBeInTheDocument();
      });
    });

    it('should apply default variant when not specified', () => {
      const { container } = render(<Button>Button</Button>);
      const button = container.querySelector('button');
      expect(button).toHaveClass('bg-dental-700');
    });
  });

  describe('Sizes', () => {
    const sizes = ['sm', 'default', 'lg', 'icon'] as const;

    sizes.forEach((size) => {
      it(`should render ${size} size`, () => {
        const { container } = render(<Button size={size}>Button</Button>);
        const button = container.querySelector('button');
        expect(button).toBeInTheDocument();
      });
    });

    it('should apply default size when not specified', () => {
      const { container } = render(<Button>Button</Button>);
      const button = container.querySelector('button');
      expect(button).toHaveClass('h-10');
    });
  });

  describe('States', () => {
    it('should render disabled button', () => {
      render(<Button disabled>Disabled</Button>);
      expect(screen.getByRole('button')).toBeDisabled();
    });

    it('should not trigger onClick when disabled', async () => {
      const onClick = jest.fn();
      const user = userEvent.setup();

      render(
        <Button disabled onClick={onClick}>
          Disabled
        </Button>
      );

      await user.click(screen.getByRole('button'));
      expect(onClick).not.toHaveBeenCalled();
    });

    it('should trigger onClick when enabled', async () => {
      const onClick = jest.fn();
      const user = userEvent.setup();

      render(<Button onClick={onClick}>Click</Button>);

      await user.click(screen.getByRole('button'));
      expect(onClick).toHaveBeenCalledTimes(1);
    });
  });

  describe('Accessibility', () => {
    it('should have focus ring on focus', () => {
      const { container } = render(<Button>Button</Button>);
      const button = container.querySelector('button');
      expect(button).toHaveClass('focus-visible:ring-2');
    });

    it('should be keyboard accessible', async () => {
      const onClick = jest.fn();
      const user = userEvent.setup();

      render(<Button onClick={onClick}>Button</Button>);

      const button = screen.getByRole('button');
      button.focus();
      expect(button).toHaveFocus();

      await user.keyboard('{Enter}');
      expect(onClick).toHaveBeenCalled();
    });

    it('should have proper ARIA attributes', () => {
      render(<Button aria-label="Custom label">Button</Button>);
      expect(screen.getByRole('button')).toHaveAttribute('aria-label', 'Custom label');
    });

    it('should support aria-disabled', () => {
      render(<Button aria-disabled="true">Button</Button>);
      expect(screen.getByRole('button')).toHaveAttribute('aria-disabled', 'true');
    });
  });

  describe('Custom Styling', () => {
    it('should apply custom className', () => {
      const { container } = render(<Button className="custom-class">Button</Button>);
      const button = container.querySelector('button');
      expect(button).toHaveClass('custom-class');
    });

    it('should merge custom className with variant styles', () => {
      const { container } = render(
        <Button variant="default" className="custom-class">
          Button
        </Button>
      );
      const button = container.querySelector('button');
      expect(button).toHaveClass('custom-class');
      expect(button).toHaveClass('bg-dental-700');
    });
  });

  describe('HTML Attributes', () => {
    it('should support data attributes', () => {
      render(<Button data-testid="custom-button">Button</Button>);
      expect(screen.getByTestId('custom-button')).toBeInTheDocument();
    });

    it('should support id attribute', () => {
      render(<Button id="my-button">Button</Button>);
      expect(screen.getByRole('button')).toHaveAttribute('id', 'my-button');
    });

    it('should support name attribute', () => {
      render(<Button name="submit-btn">Button</Button>);
      expect(screen.getByRole('button')).toHaveAttribute('name', 'submit-btn');
    });
  });

  describe('Edge Cases', () => {
    it('should handle very long text', () => {
      const longText = 'A'.repeat(100);
      render(<Button>{longText}</Button>);
      expect(screen.getByRole('button')).toHaveTextContent(longText);
    });

    it('should handle empty button', () => {
      const { container } = render(<Button />);
      expect(container.querySelector('button')).toBeInTheDocument();
    });

    it('should handle multiple clicks', async () => {
      const onClick = jest.fn();
      const user = userEvent.setup();

      render(<Button onClick={onClick}>Button</Button>);

      await user.click(screen.getByRole('button'));
      await user.click(screen.getByRole('button'));
      await user.click(screen.getByRole('button'));

      expect(onClick).toHaveBeenCalledTimes(3);
    });

    it('should handle rapid clicks', async () => {
      const onClick = jest.fn();
      const user = userEvent.setup();

      render(<Button onClick={onClick}>Button</Button>);

      const button = screen.getByRole('button');
      await user.tripleClick(button);

      expect(onClick).toHaveBeenCalled();
    });
  });

  describe('Type Variants', () => {
    it('should support button type', () => {
      render(<Button type="button">Button</Button>);
      expect(screen.getByRole('button')).toHaveAttribute('type', 'button');
    });

    it('should support submit type', () => {
      render(<Button type="submit">Submit</Button>);
      expect(screen.getByRole('button')).toHaveAttribute('type', 'submit');
    });

    it('should support reset type', () => {
      render(<Button type="reset">Reset</Button>);
      expect(screen.getByRole('button')).toHaveAttribute('type', 'reset');
    });
  });

  describe('Combination Tests', () => {
    it('should render with variant and size', () => {
      const { container } = render(
        <Button variant="secondary" size="lg">
          Large Secondary
        </Button>
      );
      const button = container.querySelector('button');
      expect(button).toHaveClass('bg-secondary');
      expect(button).toHaveClass('h-11');
    });

    it('should render disabled with variant', () => {
      render(
        <Button variant="destructive" disabled>
          Delete
        </Button>
      );
      expect(screen.getByRole('button')).toBeDisabled();
      expect(screen.getByRole('button')).toHaveClass('bg-destructive');
    });

    it('should render with all props combined', () => {
      const onClick = jest.fn();
      const { container } = render(
        <Button
          variant="outline"
          size="sm"
          className="custom"
          id="test-btn"
          onClick={onClick}
          aria-label="Test button"
        >
          Test
        </Button>
      );

      const button = container.querySelector('button');
      expect(button).toHaveClass('custom');
      expect(button).toHaveAttribute('id', 'test-btn');
      expect(button).toHaveAttribute('aria-label', 'Test button');
    });
  });
});
