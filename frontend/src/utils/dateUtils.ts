/**
 * Format date strings to readable format
 */
export const formatDate = (dateString: string, format: string = 'DD/MM/YYYY'): string => {
  if (!dateString) return ''

  const date = new Date(dateString)
  if (isNaN(date.getTime())) return dateString

  const day = String(date.getDate()).padStart(2, '0')
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const year = date.getFullYear()

  return format.replace('DD', day).replace('MM', month).replace('YYYY', String(year))
}

/**
 * Format time to HH:MM:SS
 */
export const formatTime = (): string => {
  const now = new Date()
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`
}

/**
 * Parse date string in format "DD-Mon-YY"
 */
export const parseDateString = (dateStr: string): Date | null => {
  if (dateStr.includes('-')) {
    const parts = dateStr.split('-')
    if (parts.length === 3) {
      const monthMap: Record<string, number> = {
        Jan: 0,
        Feb: 1,
        Mar: 2,
        Apr: 3,
        May: 4,
        Jun: 5,
        Jul: 6,
        Aug: 7,
        Sep: 8,
        Oct: 9,
        Nov: 10,
        Dec: 11,
      }
      const day = parseInt(parts[0])
      const month = monthMap[parts[1]]
      const year = 2000 + parseInt(parts[2])
      return new Date(year, month, day)
    }
  }
  return null
}
