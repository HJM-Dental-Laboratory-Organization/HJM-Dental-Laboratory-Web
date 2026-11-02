/**
 * Navigation configuration for sidebar menu
 */
import {
  Home,
  Inbox,
  Send,
  FileText,
  Calendar,
  BarChart3,
  CheckSquare,
  Database,
  Settings,
  Info,
  UserPlus,
} from 'lucide-react'

export const NAVIGATION_ITEMS = [
  { text: 'Home', path: '/', icon: Home },
  { text: 'In-Cases', path: '/in', icon: Inbox },
  { text: 'Out-Cases', path: '/out', icon: Send },
  { text: 'Price List', path: '/prices', icon: FileText },
  { text: 'Due Date', path: '/due', icon: Calendar },
  { text: 'Statement of Account', path: '/statement', icon: BarChart3 },
  { text: 'Pick-up Monitoring', path: '/pickup', icon: CheckSquare },
  { text: 'Dentists', path: '/external', icon: Database },
]

export const SYSTEM_ITEMS = [
  { text: 'Settings', path: '/settings', icon: Settings },
  { text: 'About Us', path: '/about', icon: Info },
]

export const ADMIN_ITEMS = [{ text: 'Invite Users', path: '/admin/invite', icon: UserPlus }]

export const PAGE_TITLES: Record<string, string> = {
  '/': 'Home',
  '/in': 'In-Cases',
  '/out': 'Out-Cases',
  '/prices': 'Price List',
  '/due': 'Due Date Monitoring',
  '/statement': 'Statement of Account',
  '/pickup': 'Pick-up Monitoring',
  '/external': 'Dentists',
  '/settings': 'Settings',
  '/about': 'About Us',
}

export const DRAWER_WIDTH = 280
