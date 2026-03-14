/**
 * useUser Hook
 * Manage single user state
 */

export const useUser = (id) => {
  // Implementation
  return {
    user: null,
    isLoading: false,
    error: null,
    fetchUser: () => {},
  };
};
