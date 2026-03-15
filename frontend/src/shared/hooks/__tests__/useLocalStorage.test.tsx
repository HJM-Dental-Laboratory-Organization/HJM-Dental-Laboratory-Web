import { renderHook, act, waitFor } from '@testing-library/react';
import { useLocalStorage } from '../useLocalStorage';

describe('useLocalStorage hook', () => {
  beforeEach(() => {
    // Clear localStorage before each test
    localStorage.clear();
    jest.clearAllMocks();
  });

  afterEach(() => {
    localStorage.clear();
  });

  describe('initialization', () => {
    it('should initialize with initial value when key does not exist', () => {
      const { result } = renderHook(() => useLocalStorage('testKey', 'initialValue'));

      expect(result.current[0]).toBe('initialValue');
    });

    it('should initialize with stored value when key exists', () => {
      localStorage.setItem('testKey', JSON.stringify('storedValue'));

      const { result } = renderHook(() => useLocalStorage('testKey', 'initialValue'));

      expect(result.current[0]).toBe('storedValue');
    });

    it('should handle complex objects', () => {
      const testObject = { id: 1, name: 'Test', nested: { value: 42 } };
      localStorage.setItem('testKey', JSON.stringify(testObject));

      const { result } = renderHook(() =>
        useLocalStorage('testKey', { id: 0, name: '', nested: { value: 0 } })
      );

      expect(result.current[0]).toEqual(testObject);
    });

    it('should handle arrays', () => {
      const testArray = [1, 2, 3, 4, 5];
      localStorage.setItem('testKey', JSON.stringify(testArray));

      const { result } = renderHook(() => useLocalStorage('testKey', []));

      expect(result.current[0]).toEqual(testArray);
    });

    it('should handle null values', () => {
      localStorage.setItem('testKey', JSON.stringify(null));

      const { result } = renderHook(() => useLocalStorage('testKey', 'default'));

      expect(result.current[0]).toBeNull();
    });

    it('should handle boolean values', () => {
      localStorage.setItem('testKey', JSON.stringify(true));

      const { result } = renderHook(() => useLocalStorage('testKey', false));

      expect(result.current[0]).toBe(true);
    });

    it('should handle numeric values', () => {
      localStorage.setItem('testKey', JSON.stringify(42));

      const { result } = renderHook(() => useLocalStorage('testKey', 0));

      expect(result.current[0]).toBe(42);
    });

    it('should return initial value on parse error', () => {
      localStorage.setItem('testKey', 'invalid json {');

      const consoleSpy = jest.spyOn(console, 'warn').mockImplementation();

      const { result } = renderHook(() => useLocalStorage('testKey', 'initialValue'));

      expect(result.current[0]).toBe('initialValue');
      expect(consoleSpy).toHaveBeenCalled();

      consoleSpy.mockRestore();
    });

    it('should handle missing localStorage gracefully', () => {
      // Mock window.localStorage to be undefined
      const originalLocalStorage = window.localStorage;
      Object.defineProperty(window, 'localStorage', {
        value: undefined,
        writable: true,
      });

      const { result } = renderHook(() => useLocalStorage('testKey', 'initialValue'));

      expect(result.current[0]).toBe('initialValue');

      // Restore localStorage
      Object.defineProperty(window, 'localStorage', {
        value: originalLocalStorage,
        writable: true,
      });
    });
  });

  describe('setValue function', () => {
    it('should update state and localStorage', () => {
      const { result } = renderHook(() => useLocalStorage('testKey', 'initial'));

      act(() => {
        result.current[1]('updated');
      });

      expect(result.current[0]).toBe('updated');
      expect(localStorage.getItem('testKey')).toBe(JSON.stringify('updated'));
    });

    it('should accept function as value', () => {
      const { result } = renderHook(() => useLocalStorage('testKey', 0));

      act(() => {
        result.current[1]((prev) => prev + 1);
      });

      expect(result.current[0]).toBe(1);
      expect(localStorage.getItem('testKey')).toBe(JSON.stringify(1));
    });

    it('should update complex objects', () => {
      const initialObject = { id: 1, name: 'Test' };
      const { result } = renderHook(() => useLocalStorage('testKey', initialObject));

      const updatedObject = { id: 2, name: 'Updated' };

      act(() => {
        result.current[1](updatedObject);
      });

      expect(result.current[0]).toEqual(updatedObject);
      expect(JSON.parse(localStorage.getItem('testKey') || '{}')).toEqual(updatedObject);
    });

    it('should update arrays', () => {
      const { result } = renderHook(() => useLocalStorage('testKey', [1, 2, 3]));

      act(() => {
        result.current[1]([1, 2, 3, 4, 5]);
      });

      expect(result.current[0]).toEqual([1, 2, 3, 4, 5]);
      expect(JSON.parse(localStorage.getItem('testKey') || '[]')).toEqual([1, 2, 3, 4, 5]);
    });

    it('should handle null values', () => {
      const { result } = renderHook(() => useLocalStorage('testKey', 'initial'));

      act(() => {
        result.current[1](null as any);
      });

      expect(result.current[0]).toBeNull();
      expect(localStorage.getItem('testKey')).toBe(JSON.stringify(null));
    });

    it('should handle errors gracefully', () => {
      const consoleSpy = jest.spyOn(console, 'error').mockImplementation();

      const { result } = renderHook(() => useLocalStorage('testKey', 'initial'));

      // Mock localStorage.setItem to throw an error
      const setItemSpy = jest.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
        throw new Error('Storage error');
      });

      act(() => {
        result.current[1]('updated');
      });

      expect(consoleSpy).toHaveBeenCalled();

      setItemSpy.mockRestore();
      consoleSpy.mockRestore();
    });

    it('should handle quota exceeded error', () => {
      const consoleSpy = jest.spyOn(console, 'error').mockImplementation();

      const { result } = renderHook(() => useLocalStorage('testKey', 'initial'));

      // Mock localStorage.setItem to throw QuotaExceededError
      const setItemSpy = jest.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
        const error = new Error('QuotaExceededError');
        error.name = 'QuotaExceededError';
        throw error;
      });

      act(() => {
        result.current[1]('updated');
      });

      expect(consoleSpy).toHaveBeenCalledWith(
        expect.stringContaining('localStorage quota exceeded'),
        expect.any(Error)
      );

      setItemSpy.mockRestore();
      consoleSpy.mockRestore();
    });
  });

  describe('cross-tab synchronization', () => {
    it('should sync state when storage event is triggered', () => {
      const { result } = renderHook(() => useLocalStorage('testKey', 'initial'));

      expect(result.current[0]).toBe('initial');

      act(() => {
        const event = new StorageEvent('storage', {
          key: 'testKey',
          newValue: JSON.stringify('updated'),
        });
        window.dispatchEvent(event);
      });

      waitFor(() => {
        expect(result.current[0]).toBe('updated');
      });
    });

    it('should handle storage event with null newValue', () => {
      localStorage.setItem('testKey', JSON.stringify('stored'));
      const { result } = renderHook(() => useLocalStorage('testKey', 'initial'));

      expect(result.current[0]).toBe('stored');

      act(() => {
        const event = new StorageEvent('storage', {
          key: 'testKey',
          newValue: null,
        });
        window.dispatchEvent(event);
      });

      waitFor(() => {
        expect(result.current[0]).toBe('initial');
      });
    });

    it('should ignore storage events for different keys', () => {
      const { result } = renderHook(() => useLocalStorage('testKey', 'initial'));

      act(() => {
        const event = new StorageEvent('storage', {
          key: 'otherKey',
          newValue: JSON.stringify('updated'),
        });
        window.dispatchEvent(event);
      });

      expect(result.current[0]).toBe('initial');
    });

    it('should handle parse error in storage event', () => {
      const consoleSpy = jest.spyOn(console, 'warn').mockImplementation();
      const { result } = renderHook(() => useLocalStorage('testKey', 'initial'));

      act(() => {
        const event = new StorageEvent('storage', {
          key: 'testKey',
          newValue: 'invalid json {',
        });
        window.dispatchEvent(event);
      });

      expect(result.current[0]).toBe('initial');
      expect(consoleSpy).toHaveBeenCalled();

      consoleSpy.mockRestore();
    });

    it('should remove event listener on unmount', () => {
      const removeEventListenerSpy = jest.spyOn(window, 'removeEventListener');

      const { unmount } = renderHook(() => useLocalStorage('testKey', 'initial'));

      unmount();

      expect(removeEventListenerSpy).toHaveBeenCalledWith('storage', expect.any(Function));

      removeEventListenerSpy.mockRestore();
    });
  });

  describe('TypeScript generics', () => {
    it('should work with custom types', () => {
      interface User {
        id: number;
        name: string;
        email: string;
      }

      const initialUser: User = { id: 1, name: 'John', email: 'john@example.com' };
      const { result } = renderHook(() => useLocalStorage<User>('user', initialUser));

      expect(result.current[0]).toEqual(initialUser);

      const updatedUser: User = { id: 2, name: 'Jane', email: 'jane@example.com' };

      act(() => {
        result.current[1](updatedUser);
      });

      expect(result.current[0]).toEqual(updatedUser);
    });

    it('should work with union types', () => {
      type Status = 'idle' | 'loading' | 'success' | 'error';

      const { result } = renderHook(() => useLocalStorage<Status>('status', 'idle'));

      expect(result.current[0]).toBe('idle');

      act(() => {
        result.current[1]('loading');
      });

      expect(result.current[0]).toBe('loading');
    });

    it('should work with array types', () => {
      interface Item {
        id: number;
        title: string;
      }

      const initialItems: Item[] = [
        { id: 1, title: 'Item 1' },
        { id: 2, title: 'Item 2' },
      ];

      const { result } = renderHook(() => useLocalStorage<Item[]>('items', initialItems));

      expect(result.current[0]).toEqual(initialItems);

      const newItems: Item[] = [
        { id: 1, title: 'Item 1' },
        { id: 2, title: 'Item 2' },
        { id: 3, title: 'Item 3' },
      ];

      act(() => {
        result.current[1](newItems);
      });

      expect(result.current[0]).toEqual(newItems);
    });
  });

  describe('edge cases', () => {
    it('should handle empty string key', () => {
      const { result } = renderHook(() => useLocalStorage('', 'initial'));

      expect(result.current[0]).toBe('initial');

      act(() => {
        result.current[1]('updated');
      });

      expect(result.current[0]).toBe('updated');
      expect(localStorage.getItem('')).toBe(JSON.stringify('updated'));
    });

    it('should handle special characters in key', () => {
      const specialKey = 'test-key_123.special@key';
      const { result } = renderHook(() => useLocalStorage(specialKey, 'initial'));

      expect(result.current[0]).toBe('initial');

      act(() => {
        result.current[1]('updated');
      });

      expect(result.current[0]).toBe('updated');
      expect(localStorage.getItem(specialKey)).toBe(JSON.stringify('updated'));
    });

    it('should handle very large objects', () => {
      const largeObject = {
        data: Array.from({ length: 1000 }, (_, i) => ({
          id: i,
          value: `Item ${i}`,
          nested: { deep: { value: i * 2 } },
        })),
      };

      const { result } = renderHook(() => useLocalStorage('largeKey', largeObject));

      expect(result.current[0]).toEqual(largeObject);

      act(() => {
        result.current[1](largeObject);
      });

      expect(result.current[0]).toEqual(largeObject);
    });

    it('should handle rapid successive updates', () => {
      const { result } = renderHook(() => useLocalStorage('testKey', 0));

      act(() => {
        result.current[1](1);
        result.current[1](2);
        result.current[1](3);
        result.current[1](4);
        result.current[1](5);
      });

      expect(result.current[0]).toBe(5);
      expect(localStorage.getItem('testKey')).toBe(JSON.stringify(5));
    });

    it('should handle updates with same value', () => {
      const { result } = renderHook(() => useLocalStorage('testKey', 'value'));

      act(() => {
        result.current[1]('value');
      });

      expect(result.current[0]).toBe('value');
      expect(localStorage.getItem('testKey')).toBe(JSON.stringify('value'));
    });

    it('should handle undefined in function updates', () => {
      const { result } = renderHook(() => useLocalStorage('testKey', { count: 0 }));

      act(() => {
        result.current[1]((prev) => {
          return { ...prev, count: prev.count + 1 };
        });
      });

      expect(result.current[0]).toEqual({ count: 1 });
    });
  });

  describe('real-world scenarios', () => {
    it('should persist authentication token', () => {
      const token = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...';
      const { result } = renderHook(() => useLocalStorage('authToken', ''));

      act(() => {
        result.current[1](token);
      });

      expect(result.current[0]).toBe(token);
      expect(localStorage.getItem('authToken')).toBe(JSON.stringify(token));
    });

    it('should persist user preferences', () => {
      interface Preferences {
        theme: 'light' | 'dark';
        language: string;
        notifications: boolean;
      }

      const preferences: Preferences = {
        theme: 'dark',
        language: 'en',
        notifications: true,
      };

      const { result } = renderHook(() =>
        useLocalStorage<Preferences>('preferences', {
          theme: 'light',
          language: 'en',
          notifications: false,
        })
      );

      act(() => {
        result.current[1](preferences);
      });

      expect(result.current[0]).toEqual(preferences);
    });

    it('should persist form data', () => {
      interface FormData {
        email: string;
        password: string;
        rememberMe: boolean;
      }

      const formData: FormData = {
        email: 'user@example.com',
        password: 'hashedPassword',
        rememberMe: true,
      };

      const { result } = renderHook(() =>
        useLocalStorage<FormData>('formData', {
          email: '',
          password: '',
          rememberMe: false,
        })
      );

      act(() => {
        result.current[1](formData);
      });

      expect(result.current[0]).toEqual(formData);
    });

    it('should persist list of items', () => {
      interface TodoItem {
        id: number;
        title: string;
        completed: boolean;
      }

      const todos: TodoItem[] = [
        { id: 1, title: 'Task 1', completed: true },
        { id: 2, title: 'Task 2', completed: false },
        { id: 3, title: 'Task 3', completed: false },
      ];

      const { result } = renderHook(() => useLocalStorage<TodoItem[]>('todos', []));

      act(() => {
        result.current[1](todos);
      });

      expect(result.current[0]).toEqual(todos);
      expect(result.current[0]).toHaveLength(3);
    });
  });
});
