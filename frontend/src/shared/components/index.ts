// Navigation components
export { default as ProtectedRoute } from './Navigation/ProtectedRoute';
export { default as RoleBasedRoute } from './Navigation/RoleBasedRoute';
export { default as Breadcrumb } from './Navigation/Breadcrumb';
export type { BreadcrumbItem, BreadcrumbProps } from './Navigation/Breadcrumb';

// Layout components
export { default as Layout } from './Layout/Layout';
export { Header } from './Layout/Header';
export { Sidebar } from './Layout/Sidebar';
export { Footer } from './Layout/Footer';

// Table components
export { DataTable } from './Tables/DataTable';
export type { DataTableColumn, RowAction, DataTableProps } from './Tables/DataTable';
export { Pagination } from './Tables/Pagination';
export type { PaginationProps } from './Tables/Pagination';

// Form components
export { FormField } from './Forms/FormField';
export type { FormFieldProps } from './Forms/FormField';

// Alert components
export { default as Toast } from './Alerts/Toast';
export type { ToastProps } from './Alerts/Toast';
export { default as Alert } from './Alerts/Alert';
export type { AlertProps } from './Alerts/Alert';
export { default as ErrorBoundary } from './Alerts/ErrorBoundary';
export type { ErrorBoundaryProps } from './Alerts/ErrorBoundary';
export { default as ToastContainer } from './Alerts/ToastContainer';
export type { ToastContainerProps } from './Alerts/ToastContainer';

// Modal components
export { default as Modal } from './Modals/Modal';
export type { ModalProps } from './Modals/Modal';
export { default as ConfirmDialog } from './Modals/ConfirmDialog';
export type { ConfirmDialogProps } from './Modals/ConfirmDialog';
// Loading components
export { Spinner } from './Loading/Spinner';
export type { SpinnerProps } from './Loading/Spinner';
export { Skeleton } from './Loading/Skeleton';
export type { SkeletonProps } from './Loading/Skeleton';

// UI components
export { Button } from './ui/button';
export type { ButtonProps } from './ui/button';
export { Link } from './ui/link';
export type { LinkProps, InternalLinkProps, ExternalLinkProps } from './ui/link';
