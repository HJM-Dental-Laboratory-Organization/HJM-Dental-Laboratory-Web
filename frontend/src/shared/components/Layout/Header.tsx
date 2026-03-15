import React, { useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { Button } from '@/shared/components/ui/button';
import { Menu, X, LogOut, User } from 'lucide-react';

interface HeaderProps {
  onMenuClick?: () => void;
  isSidebarOpen?: boolean;
}

/**
 * Header Component
 * Displays top navigation with user menu and logout functionality
 * Responsive design: hamburger menu on mobile, full menu on desktop
 */
export const Header: React.FC<HeaderProps> = ({ onMenuClick, isSidebarOpen = false }) => {
  const { user, logout } = useAuth();
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
  };

  return (
    <header className="sticky top-0 z-40 w-full border-b border-border bg-background shadow-sm">
      <div className="flex h-16 items-center justify-between px-4 md:px-6">
        {/* Left section: Logo and hamburger menu */}
        <div className="flex items-center gap-4">
          {/* Hamburger menu - visible on mobile and tablet */}
          <button
            onClick={onMenuClick}
            className="inline-flex md:hidden h-10 w-10 items-center justify-center rounded-md hover:bg-accent"
            aria-label="Toggle menu"
          >
            {isSidebarOpen ? (
              <X className="h-5 w-5" />
            ) : (
              <Menu className="h-5 w-5" />
            )}
          </button>

          {/* Logo/Brand */}
          <div className="flex items-center gap-2">
            <div className="h-8 w-8 rounded-lg bg-dental-700 flex items-center justify-center">
              <span className="text-white font-bold text-sm">HJM</span>
            </div>
            <h1 className="hidden sm:block text-lg font-semibold text-foreground">
              HJM Dental Lab
            </h1>
          </div>
        </div>

        {/* Right section: User menu */}
        <div className="flex items-center gap-4">
          {/* User info - visible on desktop */}
          <div className="hidden md:flex items-center gap-2">
            <div className="text-right">
              <p className="text-sm font-medium text-foreground">{user?.fullName}</p>
              <p className="text-xs text-muted-foreground">{user?.role}</p>
            </div>
          </div>

          {/* User menu dropdown */}
          <div className="relative">
            <button
              onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
              className="flex h-10 w-10 items-center justify-center rounded-full bg-dental-100 hover:bg-dental-200 transition-colors"
              aria-label="User menu"
            >
              {user?.profileImage ? (
                <img
                  src={user.profileImage}
                  alt={user.fullName}
                  className="h-10 w-10 rounded-full object-cover"
                />
              ) : (
                <User className="h-5 w-5 text-dental-700" />
              )}
            </button>

            {/* Dropdown menu */}
            {isUserMenuOpen && (
              <div className="absolute right-0 mt-2 w-48 rounded-lg border border-border bg-background shadow-lg">
                <div className="p-4 border-b border-border">
                  <p className="text-sm font-medium text-foreground">{user?.fullName}</p>
                  <p className="text-xs text-muted-foreground">{user?.email}</p>
                </div>
                <div className="p-2">
                  <button
                    onClick={handleLogout}
                    className="w-full flex items-center gap-2 px-4 py-2 text-sm text-foreground hover:bg-accent rounded-md transition-colors"
                  >
                    <LogOut className="h-4 w-4" />
                    Logout
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
