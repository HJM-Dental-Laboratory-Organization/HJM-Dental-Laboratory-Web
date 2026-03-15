import { renderHook, act, waitFor } from '@testing-library/react';
import { useApi } from '../useApi';
import axios from 'axios';

// Mock axios
jest.mock('axios');

// Mock the axios instance
jest.mock('../../../services/axiosInstance', () => ({
  api: {
    get: jest.fn(),
    post: jest.fn(),
    put: jest.fn(),
    delete: jest.fn(),
    patch: jest.fn(),
  },
}));

const mockedAxios = axios as jest.Mocked<typeof axios>;
import { api } from '../../../services/axiosInstance';

describe('useApi hook', () => {
  let mockCancelSource: any;

  beforeEach(() => {
    jest.clearAllMocks();

    // Setup axios mocks
    mockCancelSource = {
      token: 'mock-token',
      cancel: jest.fn(),
    };

    mockedAxios.CancelToken = {
      source: jest.fn(() => mockCancelSource),
    } as any;

    mockedAxios.isCancel = jest.fn((err) => err?.message?.includes('cancelled'));
  });

  describe('initialization', () => {
    it('should initialize with null data, false loading, and null error', () => {
      const { result } = renderHook(() => useApi<{ id: number; name: string }>());

      expect(result.current.data).toBeNull();
      expect(result.current.loading).toBe(false);
      expect(result.current.error).toBeNull();
      expect(typeof result.current.execute).toBe('function');
    });

    it('should have execute function available', () => {
      const { result } = renderHook(() => useApi());

      expect(result.current.execute).toBeDefined();
      expect(typeof result.current.execute).toBe('function');
    });
  });

  describe('execute function', () => {
    it('should fetch data successfully', async () => {
      const mockData = { id: 1, name: 'Test User' };
      (api.get as jest.Mock).mockResolvedValue({
        data: { data: mockData },
      });

      const { result } = renderHook(() => useApi<typeof mockData>());

      await act(async () => {
        const response = await result.current.execute('/users/1');
        expect(response).toEqual(mockData);
      });

      await waitFor(() => {
        expect(result.current.data).toEqual(mockData);
        expect(result.current.loading).toBe(false);
        expect(result.current.error).toBeNull();
      });
    });

    it('should set loading state during request', async () => {
      (api.get as jest.Mock).mockImplementation(
        () =>
          new Promise((resolve) =>
            setTimeout(() => resolve({ data: { data: { id: 1 } } }), 100)
          )
      );

      const { result } = renderHook(() => useApi());

      act(() => {
        result.current.execute('/users/1');
      });

      expect(result.current.loading).toBe(true);

      await waitFor(() => {
        expect(result.current.loading).toBe(false);
      });
    });

    it('should handle errors gracefully', async () => {
      const mockError = new Error('Network error');
      (api.get as jest.Mock).mockRejectedValue(mockError);

      const { result } = renderHook(() => useApi());

      await act(async () => {
        try {
          await result.current.execute('/users/1');
        } catch (err) {
          // Error is expected
        }
      });

      await waitFor(() => {
        expect(result.current.error).toEqual(mockError);
        expect(result.current.loading).toBe(false);
        expect(result.current.data).toBeNull();
      });
    });

    it('should handle API response with nested data structure', async () => {
      const mockData = { id: 1, name: 'Test' };
      (api.get as jest.Mock).mockResolvedValue({
        data: { data: mockData },
      });

      const { result } = renderHook(() => useApi<typeof mockData>());

      await act(async () => {
        await result.current.execute('/users/1');
      });

      await waitFor(() => {
        expect(result.current.data).toEqual(mockData);
      });
    });

    it('should handle API response with flat data structure', async () => {
      const mockData = { id: 1, name: 'Test' };
      (api.get as jest.Mock).mockResolvedValue({
        data: mockData,
      });

      const { result } = renderHook(() => useApi<typeof mockData>());

      await act(async () => {
        await result.current.execute('/users/1');
      });

      await waitFor(() => {
        expect(result.current.data).toEqual(mockData);
      });
    });

    it('should accept and merge custom config', async () => {
      const mockData = { id: 1 };
      (api.get as jest.Mock).mockResolvedValue({
        data: { data: mockData },
      });

      const { result } = renderHook(() =>
        useApi<typeof mockData>(undefined, { headers: { 'X-Custom': 'value' } })
      );

      await act(async () => {
        await result.current.execute('/users/1', { timeout: 5000 });
      });

      await waitFor(() => {
        expect(result.current.data).toEqual(mockData);
      });

      expect(api.get).toHaveBeenCalledWith(
        '/users/1',
        expect.objectContaining({
          headers: { 'X-Custom': 'value' },
          timeout: 5000,
        })
      );
    });

    it('should clear previous error on successful request', async () => {
      const mockData = { id: 1 };
      (api.get as jest.Mock)
        .mockRejectedValueOnce(new Error('First error'))
        .mockResolvedValueOnce({ data: { data: mockData } });

      const { result } = renderHook(() => useApi<typeof mockData>());

      // First request fails
      await act(async () => {
        try {
          await result.current.execute('/users/1');
        } catch (err) {
          // Expected
        }
      });

      expect(result.current.error).not.toBeNull();

      // Second request succeeds
      await act(async () => {
        await result.current.execute('/users/1');
      });

      await waitFor(() => {
        expect(result.current.error).toBeNull();
        expect(result.current.data).toEqual(mockData);
      });
    });

    it('should handle cancelled requests', async () => {
      const cancelledError = new Error('Request cancelled');
      mockedAxios.isCancel = jest.fn().mockReturnValue(true);
      (api.get as jest.Mock).mockRejectedValue(cancelledError);

      const { result } = renderHook(() => useApi());

      await act(async () => {
        try {
          await result.current.execute('/users/1');
        } catch (err) {
          // Expected
        }
      });

      // Error should not be set for cancelled requests
      expect(result.current.error).toBeNull();
    });
  });

  describe('auto-execute', () => {
    it('should auto-execute when initialUrl is provided', async () => {
      const mockData = { id: 1, name: 'Test' };
      (api.get as jest.Mock).mockResolvedValue({
        data: { data: mockData },
      });

      const { result } = renderHook(() =>
        useApi<typeof mockData>('/users/1', { autoExecute: true })
      );

      await waitFor(() => {
        expect(result.current.data).toEqual(mockData);
      });

      expect(api.get).toHaveBeenCalledWith(
        '/users/1',
        expect.objectContaining({
          autoExecute: true,
        })
      );
    });

    it('should not auto-execute when autoExecute is false', async () => {
      const { result } = renderHook(() =>
        useApi('/users/1', { autoExecute: false })
      );

      await waitFor(() => {
        expect(result.current.loading).toBe(false);
      });

      expect(api.get).not.toHaveBeenCalled();
    });

    it('should not auto-execute without initialUrl', async () => {
      const { result } = renderHook(() => useApi());

      await waitFor(() => {
        expect(result.current.loading).toBe(false);
      });

      expect(api.get).not.toHaveBeenCalled();
    });
  });

  describe('cleanup on unmount', () => {
    it('should cancel request on component unmount', async () => {
      (api.get as jest.Mock).mockImplementation(
        () =>
          new Promise((resolve) =>
            setTimeout(() => resolve({ data: { data: { id: 1 } } }), 1000)
          )
      );

      const { unmount } = renderHook(() => useApi('/users/1'));

      // Start the request
      await waitFor(() => {
        expect(api.get).toHaveBeenCalled();
      });

      unmount();

      expect(mockCancelSource.cancel).toHaveBeenCalledWith('Component unmounted');
    });
  });

  describe('multiple requests', () => {
    it('should cancel previous request when new request is made', async () => {
      const mockData1 = { id: 1 };
      const mockData2 = { id: 2 };

      (api.get as jest.Mock)
        .mockResolvedValueOnce({ data: { data: mockData1 } })
        .mockResolvedValueOnce({ data: { data: mockData2 } });

      const { result } = renderHook(() => useApi());

      await act(async () => {
        result.current.execute('/users/1');
      });

      await act(async () => {
        result.current.execute('/users/2');
      });

      expect(mockCancelSource.cancel).toHaveBeenCalledWith(
        'Request cancelled due to new request'
      );
    });

    it('should handle sequential requests correctly', async () => {
      const mockData1 = { id: 1, name: 'User 1' };
      const mockData2 = { id: 2, name: 'User 2' };

      (api.get as jest.Mock)
        .mockResolvedValueOnce({ data: { data: mockData1 } })
        .mockResolvedValueOnce({ data: { data: mockData2 } });

      const { result } = renderHook(() => useApi<typeof mockData1>());

      await act(async () => {
        await result.current.execute('/users/1');
      });

      expect(result.current.data).toEqual(mockData1);

      await act(async () => {
        await result.current.execute('/users/2');
      });

      expect(result.current.data).toEqual(mockData2);
    });
  });

  describe('error handling', () => {
    it('should convert non-Error objects to Error', async () => {
      mockedAxios.isCancel = jest.fn().mockReturnValue(false);
      (api.get as jest.Mock).mockRejectedValue('String error');

      const { result } = renderHook(() => useApi());

      await act(async () => {
        try {
          await result.current.execute('/users/1');
        } catch (err) {
          // Expected
        }
      });

      await waitFor(() => {
        expect(result.current.error).toBeInstanceOf(Error);
        expect(result.current.error?.message).toBe('An error occurred');
      });
    });

    it('should preserve Error objects', async () => {
      mockedAxios.isCancel = jest.fn().mockReturnValue(false);
      const customError = new Error('Custom error message');
      (api.get as jest.Mock).mockRejectedValue(customError);

      const { result } = renderHook(() => useApi());

      await act(async () => {
        try {
          await result.current.execute('/users/1');
        } catch (err) {
          // Expected
        }
      });

      await waitFor(() => {
        expect(result.current.error).toEqual(customError);
      });
    });
  });

  describe('TypeScript generics', () => {
    it('should work with custom types', async () => {
      interface User {
        userID: number;
        fullName: string;
        email: string;
      }

      const mockUser: User = {
        userID: 1,
        fullName: 'John Doe',
        email: 'john@example.com',
      };

      (api.get as jest.Mock).mockResolvedValue({
        data: { data: mockUser },
      });

      const { result } = renderHook(() => useApi<User>());

      await act(async () => {
        await result.current.execute('/users/1');
      });

      await waitFor(() => {
        expect(result.current.data).toEqual(mockUser);
      });
    });

    it('should work with array types', async () => {
      interface Item {
        id: number;
        name: string;
      }

      const mockItems: Item[] = [
        { id: 1, name: 'Item 1' },
        { id: 2, name: 'Item 2' },
      ];

      (api.get as jest.Mock).mockResolvedValue({
        data: { data: mockItems },
      });

      const { result } = renderHook(() => useApi<Item[]>());

      await act(async () => {
        await result.current.execute('/items');
      });

      await waitFor(() => {
        expect(result.current.data).toEqual(mockItems);
        expect(Array.isArray(result.current.data)).toBe(true);
      });
    });
  });
});
