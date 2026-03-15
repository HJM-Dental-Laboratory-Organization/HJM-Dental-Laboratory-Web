import { useState, useEffect, useCallback } from 'react';

/**
 * Custom hook for managing localStorage with automatic serialization/deserialization
 * and state synchronization across browser tabs
 * 
 * Features:
 * - Automatic JSON serialization when storing
 * - Automatic JSON deserialization when retrieving
 * - Sync state changes across browser tabs using storage events
 * - Error handling for quota exceeded and parse errors
 * - TypeScript support for generic value types
 * - Graceful fallback to initial value on errors
 * 
 * @template T - Type of value being stored
 * @param key - localStorage key
 * @param initialValue - Initial value if key doesn't exist in localStorage
 * @returns Tuple of [value, setValue] similar to useState
 * 
 * @example
 * ```tsx
 * function MyComponent() {
 *   const [user, setUser] = useLocalStorage<User>('user', null);
 *   
 *   const handleLogin = (userData: User) => {
 *     setUser(userData);
 *   };
 *   
 *   return (
 *     <div>
 *       {user ? <p>Welcome {user.name}</p> : <p>Not logged in</p>}
 *     </div>
 *   );
 * }
 * ```
 */
export const useLocalStorage = <T,>(
  key: string,
  initialValue: T
): [T, (value: T | ((val: T) => T)) => void] => {
  // State to store our value
  const [storedValue, setStoredValue] = useState<T>(() => {
    try {
      // Get from local storage by key
      const item = typeof window !== 'undefined' ? window.localStorage.getItem(key) : null;
      
      if (item) {
        // Parse stored json or if none return initialValue
        return JSON.parse(item);
      }
      return initialValue;
    } catch (error) {
      // If error also return initialValue
      console.warn(`Error reading localStorage key "${key}":`, error);
      return initialValue;
    }
  });

  /**
   * Return a wrapped version of useState's setter function that
   * persists the new value to localStorage
   */
  const setValue = useCallback(
    (value: T | ((val: T) => T)) => {
      try {
        // Allow value to be a function so we have same API as useState
        const valueToStore = value instanceof Function ? value(storedValue) : value;
        
        // Save state
        setStoredValue(valueToStore);
        
        // Save to local storage
        if (typeof window !== 'undefined') {
          window.localStorage.setItem(key, JSON.stringify(valueToStore));
        }
      } catch (error) {
        // Handle quota exceeded error
        if (error instanceof Error) {
          if (error.name === 'QuotaExceededError') {
        console.error(`localStorage quota exceeded for key "${key}"`, error);
      } else {
        console.error(`Error setting localStorage key "${key}":`, error);
      }
    }
      }
    },
    [key, storedValue]
  );

  /**
   * Listen for changes in other tabs/windows
   */
  useEffect(() => {
    const handleStorageChange = (e: StorageEvent) => {
      // Only update if the key matches and the change came from another tab
      if (e.key === key && e.newValue !== null) {
        try {
          setStoredValue(JSON.parse(e.newValue));
        } catch (error) {
          console.warn(`Error parsing storage event for key "${key}":`, error);
        }
      }
      // If newValue is null, the key was deleted in another tab
      if (e.key === key && e.newValue === null) {
        setStoredValue(initialValue);
      }
    };

    // Add event listener
    if (typeof window !== 'undefined') {
      window.addEventListener('storage', handleStorageChange);
    }

    // Remove event listener on cleanup
    return () => {
      if (typeof window !== 'undefined') {
        window.removeEventListener('storage', handleStorageChange);
      }
    };
  }, [key, initialValue]);

  return [storedValue, setValue];
};

export default useLocalStorage;
