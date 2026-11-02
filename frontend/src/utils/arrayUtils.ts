/**
 * Array and filtering utilities
 */

export const filterBySearchTerm = <T extends Record<string, any>>(
  items: T[],
  searchTerm: string,
  searchableFields: (keyof T)[],
): T[] => {
  if (!searchTerm.trim()) return items

  const lowerQuery = searchTerm.toLowerCase()
  return items.filter((item) =>
    searchableFields.some((field) => {
      const value = item[field]
      return String(value || '')
        .toLowerCase()
        .includes(lowerQuery)
    }),
  )
}

/**
 * Paginate array
 */
export const paginate = <T>(items: T[], page: number, itemsPerPage: number): T[] => {
  const startIndex = (page - 1) * itemsPerPage
  return items.slice(startIndex, startIndex + itemsPerPage)
}

/**
 * Get total pages for pagination
 */
export const calculateTotalPages = (totalItems: number, itemsPerPage: number): number => {
  return Math.ceil(totalItems / itemsPerPage)
}

/**
 * Debounce function
 */
export const debounce = <T extends (...args: any[]) => any>(
  func: T,
  delay: number,
): ((...args: Parameters<T>) => void) => {
  let timeoutId: NodeJS.Timeout

  return (...args: Parameters<T>) => {
    clearTimeout(timeoutId)
    timeoutId = setTimeout(() => func(...args), delay)
  }
}
