/**
 * Shared custom hooks
 */

export { useAuth } from './useAuth'
export { useApi } from './useApi'
export { useForm } from './useForm'
export { usePagination } from './usePagination'
export { useLocalStorage } from './useLocalStorage'
export { useFormDraft, useOnlineStatus } from './useFormDraft'
export { useOfflineOutbox, isNetworkError } from './useOfflineOutbox'
export type {
  UseFormReturn,
  FormErrors,
  FormTouched,
  FormValidators,
  UseFormConfig,
} from './useForm'
export type { UsePaginationReturn, PaginationState, UsePaginationConfig } from './usePagination'
