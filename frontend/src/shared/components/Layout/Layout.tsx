import React, { useState } from 'react';
import { Header } from './Header';
import { Sidebar } from './Sidebar';
import { Footer } from './Footer';

interface LayoutProps {
  children: React.ReactNode;
  showFooter?: boolean;
}

/**
 * Layout Component
 * Main layout wrapper providing consistent structure across all pages
 * Includes Header, Sidebar, and Footer with responsive design
 *
 * Features:
 * - Responsive design (mobile, tablet, desktop)
 * - Hamburger menu on mobile
 * - Collapsible sidebar
 * - Touch-friendly interactive elements (44x44px minimum)
 * - Consistent navigation and user menu
 */
export const Layout: React.FC<LayoutProps> = ({ children, showFooter = true }) => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const handleMenuClick = () => {
    setIsSidebarOpen(!isSidebarOpen);
  };

  const handleSidebarClose = () => {
    setIsSidebarOpen(false);
  };

  return (
    <div className="flex flex-col min-h-screen bg-background">
      {/* Header */}
      <Header onMenuClick={handleMenuClick} isSidebarOpen={isSidebarOpen} />

      {/* Main content area */}
      <div className="flex flex-1">
        {/* Sidebar */}
        <Sidebar isOpen={isSidebarOpen} onClose={handleSidebarClose} />

        {/* Page content */}
        <main className="flex-1 overflow-auto">
          <div className="p-4 md:p-6 lg:p-8">
            {children}
          </div>
        </main>
      </div>

      {/* Footer */}
      {showFooter && <Footer />}
    </div>
  );
};

export default Layout;
