import React from 'react';
import { render, screen } from '@testing-library/react';
import { Footer } from '../Footer';

describe('Footer Component', () => {
  it('should render footer with copyright text', () => {
    render(<Footer />);
    const currentYear = new Date().getFullYear();
    expect(screen.getByText(new RegExp(`© ${currentYear}`))).toBeInTheDocument();
  });

  it('should display footer links', () => {
    render(<Footer />);
    expect(screen.getByText('Privacy Policy')).toBeInTheDocument();
    expect(screen.getByText('Terms of Service')).toBeInTheDocument();
    expect(screen.getByText('Contact')).toBeInTheDocument();
  });

  it('should have proper footer links structure', () => {
    render(<Footer />);
    const links = screen.getAllByRole('link');
    expect(links.length).toBe(3);
  });

  it('should have border-top styling', () => {
    const { container } = render(<Footer />);
    const footer = container.querySelector('footer');
    expect(footer).toHaveClass('border-t', 'border-border');
  });

  it('should have responsive padding', () => {
    const { container } = render(<Footer />);
    const footer = container.querySelector('footer');
    expect(footer).toHaveClass('px-4', 'md:px-6');
  });

  it('should have responsive layout (stacked on mobile, horizontal on desktop)', () => {
    const { container } = render(<Footer />);
    const contentDiv = container.querySelector('.flex');
    expect(contentDiv).toHaveClass('flex-col', 'md:flex-row');
  });

  it('should display copyright text centered on mobile', () => {
    const { container } = render(<Footer />);
    const copyrightDiv = container.querySelector('.text-center');
    expect(copyrightDiv).toBeInTheDocument();
  });

  it('should have proper background styling', () => {
    const { container } = render(<Footer />);
    const footer = container.querySelector('footer');
    expect(footer).toHaveClass('bg-background');
  });

  it('should have proper text styling for links', () => {
    render(<Footer />);
    const links = screen.getAllByRole('link');
    links.forEach((link) => {
      expect(link).toHaveClass('text-sm', 'text-muted-foreground');
    });
  });

  it('should have hover effect on links', () => {
    render(<Footer />);
    const links = screen.getAllByRole('link');
    links.forEach((link) => {
      expect(link).toHaveClass('hover:text-foreground');
    });
  });

  it('should have proper gap between elements', () => {
    const { container } = render(<Footer />);
    const contentDiv = container.querySelector('.flex');
    expect(contentDiv).toHaveClass('gap-4');
  });

  it('should display HJM Dental Laboratory Management System text', () => {
    render(<Footer />);
    expect(screen.getByText(/HJM Dental Laboratory Management System/)).toBeInTheDocument();
  });

  it('should have proper vertical padding', () => {
    const { container } = render(<Footer />);
    const footer = container.querySelector('footer');
    expect(footer).toHaveClass('py-6');
  });
});
