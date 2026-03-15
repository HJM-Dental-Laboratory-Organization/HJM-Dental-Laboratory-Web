import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { ROUTES, ROLE_PERMISSIONS, USER_ROLES } from '@/shared/utils/constants';
import {
  LayoutDashboard,
  Building2,
  Users,
  FileText,
  CreditCard,
  Mail,
  Settings,
  ChevronRight,
} from 'lucide-react';

interface SidebarProps {
  isOpen?: boolean;
  onClose?: () => void;
}

interface NavItem {
  label: string;
  href: string;
  icon: React.ReactNode;
  requiredPermission: string;
}

/**
 * Sidebar Component
 * Displays feature navigation with role-based menu items
 * Responsive design: hidden on mobile, collapsed on tablet, full on desktop
 */
export const Sidebar: React.FC<SidebarProps> = ({ isOpen = true, onClose }) => {
  const { user } = useAuth();
  const location = useLocation();

  // Navigation items with required permissions
  const navItems: NavItem[] = [
    {
      label: 'Dashboard',
      href: ROUTES.DASHBOARD,
      icon: <LayoutDashboard className="h-5 w-5" />,
      requiredPermission: 'view_dashboard',
    },
    {
      label: 'Clinics',
      href: ROUTES.CLINICS,
      icon: <Building2 className="h-5 w-5" />,
      requiredPermission: 'manage_clinics',
    },
    {
      label: 'Clients',
      href: ROUTES.CLIENTS,
      icon: <Users className="h-5 w-5" />,
      requiredPermission: 'manage_clients',
    },
    {
      label: 'Job Orders',
      href: ROUTES.JOB_ORDERS,
      icon: <FileText className="h-5 w-5" />,
      requiredPermission: 'manage_job_orders',
    },
    {
      label: 'Payments',
      href: ROUTES.PAYMENTS,
      icon: <CreditCard className="h-5 w-5" />,
      requiredPermission: 'manage_payments',
    },
    {
      label: 'Invitations',
      href: ROUTES.INVITATIONS,
      icon: <Mail className="h-5 w-5" />,
      requiredPermission: 'manage_invitations',
    },
    {
      label: 'Users',
      href: ROUTES.USERS,
      icon: <Settings className="h-5 w-5" />,
      requiredPermission: 'manage_users',
    },
  ];

  // Filter items based on user role
  const userPermissions = user ? ROLE_PERMISSIONS[user.role as keyof typeof USER_ROLES] : [];
  const visibleItems = navItems.filter((item) => userPermissions.includes(item.requiredPermission));

  const isActive = (href: string) => location.pathname === href;

  return (
    <>
      {/* Mobile overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 z-30 bg-black/50 md:hidden"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed left-0 top-16 z-40 h-[calc(100vh-4rem)] w-64 border-r border-border bg-background transition-transform duration-300 md:relative md:top-0 md:translate-x-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <nav className="flex flex-col gap-2 p-4">
          {visibleItems.map((item) => (
            <Link
              key={item.href}
              to={item.href}
              onClick={onClose}
              className={`flex items-center gap-3 rounded-lg px-4 py-3 text-sm font-medium transition-colors min-h-[44px] ${
                isActive(item.href)
                  ? 'bg-dental-100 text-dental-700'
                  : 'text-foreground hover:bg-accent'
              }`}
            >
              {item.icon}
              <span className="flex-1">{item.label}</span>
              {isActive(item.href) && <ChevronRight className="h-4 w-4" />}
            </Link>
          ))}
        </nav>
      </aside>
    </>
  );
};

export default Sidebar;
