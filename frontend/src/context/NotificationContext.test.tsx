import React from 'react';
import { render, screen, waitFor, act } from '@testing-library/react';
import { NotificationProvider, useNotification, NotificationType } from './NotificationContext';

/**
 * Test component that uses the notification context
 */
const TestComponent = () => {
  const { notifications, addNotification, removeNotification, clearNotifications } =
    useNotification();

  return (
    <div>
      <div data-testid="notification-count">{notifications.length}</div>
      <div data-testid="notifications">
        {notifications.map((notif) => (
          <div key={notif.id} data-testid={`notification-${notif.id}`}>
            {notif.type}: {notif.message}
          </div>
        ))}
      </div>
      <button
        onClick={() => addNotification('Success message', 'success')}
        data-testid="add-success"
      >
        Add Success
      </button>
      <button
        onClick={() => addNotification('Error message', 'error')}
        data-testid="add-error"
      >
        Add Error
      </button>
      <button
        onClick={() => addNotification('Warning message', 'warning')}
        data-testid="add-warning"
      >
        Add Warning
      </button>
      <button
        onClick={() => addNotification('Info message', 'info')}
        data-testid="add-info"
      >
        Add Info
      </button>
      <button
        onClick={() => addNotification('No auto-dismiss', 'error', 0)}
        data-testid="add-no-dismiss"
      >
        Add No Dismiss
      </button>
      <button
        onClick={() => {
          const id = addNotification('Manual dismiss test', 'info');
          removeNotification(id);
        }}
        data-testid="add-and-remove"
      >
        Add and Remove
      </button>
      <button onClick={() => clearNotifications()} data-testid="clear-all">
        Clear All
      </button>
    </div>
  );
};

describe('NotificationContext', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    jest.useFakeTimers();
  });

  afterEach(() => {
    jest.runOnlyPendingTimers();
    jest.useRealTimers();
  });

  describe('NotificationProvider', () => {
    it('should render children correctly', () => {
      render(
        <NotificationProvider>
          <div>Test Content</div>
        </NotificationProvider>
      );
      expect(screen.getByText('Test Content')).toBeInTheDocument();
    });

    it('should provide initial empty notifications array', () => {
      render(
        <NotificationProvider>
          <TestComponent />
        </NotificationProvider>
      );
      expect(screen.getByTestId('notification-count')).toHaveTextContent('0');
    });
  });

  describe('useNotification hook', () => {
    it('should throw error when used outside NotificationProvider', () => {
      const TestComponentWithoutProvider = () => {
        useNotification();
        return null;
      };

      const consoleSpy = jest.spyOn(console, 'error').mockImplementation();

      expect(() => {
        render(<TestComponentWithoutProvider />);
      }).toThrow('useNotification must be used within a NotificationProvider');

      consoleSpy.mockRestore();
    });

    it('should provide all notification methods', () => {
      const TestComponentWithMethods = () => {
        const { addNotification, removeNotification, clearNotifications } = useNotification();

        return (
          <div>
            <div data-testid="has-add">{typeof addNotification === 'function' ? 'yes' : 'no'}</div>
            <div data-testid="has-remove">
              {typeof removeNotification === 'function' ? 'yes' : 'no'}
            </div>
            <div data-testid="has-clear">
              {typeof clearNotifications === 'function' ? 'yes' : 'no'}
            </div>
          </div>
        );
      };

      render(
        <NotificationProvider>
          <TestComponentWithMethods />
        </NotificationProvider>
      );

      expect(screen.getByTestId('has-add')).toHaveTextContent('yes');
      expect(screen.getByTestId('has-remove')).toHaveTextContent('yes');
      expect(screen.getByTestId('has-clear')).toHaveTextContent('yes');
    });
  });

  describe('addNotification', () => {
    it('should add success notification', async () => {
      render(
        <NotificationProvider>
          <TestComponent />
        </NotificationProvider>
      );

      const addButton = screen.getByTestId('add-success');

      await act(async () => {
        addButton.click();
      });

      await waitFor(() => {
        expect(screen.getByTestId('notification-count')).toHaveTextContent('1');
      });

      expect(screen.getByText(/Success message/)).toBeInTheDocument();
    });

    it('should add error notification', async () => {
      render(
        <NotificationProvider>
          <TestComponent />
        </NotificationProvider>
      );

      const addButton = screen.getByTestId('add-error');

      await act(async () => {
        addButton.click();
      });

      await waitFor(() => {
        expect(screen.getByTestId('notification-count')).toHaveTextContent('1');
      });

      expect(screen.getByText(/Error message/)).toBeInTheDocument();
    });

    it('should add warning notification', async () => {
      render(
        <NotificationProvider>
          <TestComponent />
        </NotificationProvider>
      );

      const addButton = screen.getByTestId('add-warning');

      await act(async () => {
        addButton.click();
      });

      await waitFor(() => {
        expect(screen.getByTestId('notification-count')).toHaveTextContent('1');
      });

      expect(screen.getByText(/Warning message/)).toBeInTheDocument();
    });

    it('should add info notification', async () => {
      render(
        <NotificationProvider>
          <TestComponent />
        </NotificationProvider>
      );

      const addButton = screen.getByTestId('add-info');

      await act(async () => {
        addButton.click();
      });

      await waitFor(() => {
        expect(screen.getByTestId('notification-count')).toHaveTextContent('1');
      });

      expect(screen.getByText(/Info message/)).toBeInTheDocument();
    });

    it('should return notification id', async () => {
      let returnedId: string | undefined;

      const TestComponentWithId = () => {
        const { addNotification } = useNotification();

        return (
          <button
            onClick={() => {
              returnedId = addNotification('Test', 'success');
            }}
            data-testid="add-button"
          >
            Add
          </button>
        );
      };

      render(
        <NotificationProvider>
          <TestComponentWithId />
        </NotificationProvider>
      );

      const addButton = screen.getByTestId('add-button');

      await act(async () => {
        addButton.click();
      });

      expect(returnedId).toBeDefined();
      expect(typeof returnedId).toBe('string');
    });

    it('should support custom duration', async () => {
      render(
        <NotificationProvider>
          <TestComponent />
        </NotificationProvider>
      );

      const addButton = screen.getByTestId('add-no-dismiss');

      await act(async () => {
        addButton.click();
      });

      await waitFor(() => {
        expect(screen.getByTestId('notification-count')).toHaveTextContent('1');
      });

      // Advance timers by default duration (3000ms)
      await act(async () => {
        jest.advanceTimersByTime(3000);
      });

      // Notification should still be there since duration is 0
      expect(screen.getByTestId('notification-count')).toHaveTextContent('1');
    });

    it('should auto-dismiss notification after default duration', async () => {
      render(
        <NotificationProvider>
          <TestComponent />
        </NotificationProvider>
      );

      const addButton = screen.getByTestId('add-success');

      await act(async () => {
        addButton.click();
      });

      await waitFor(() => {
        expect(screen.getByTestId('notification-count')).toHaveTextContent('1');
      });

      // Advance timers by default duration (3000ms)
      await act(async () => {
        jest.advanceTimersByTime(3000);
      });

      // Notification should be removed
      await waitFor(() => {
        expect(screen.getByTestId('notification-count')).toHaveTextContent('0');
      });
    });

    it('should auto-dismiss notification after custom duration', async () => {
      const TestComponentWithCustomDuration = () => {
        const { notifications, addNotification } = useNotification();

        return (
          <div>
            <div data-testid="notification-count">{notifications.length}</div>
            <button
              onClick={() => addNotification('Custom duration', 'success', 1000)}
              data-testid="add-button"
            >
              Add
            </button>
          </div>
        );
      };

      render(
        <NotificationProvider>
          <TestComponentWithCustomDuration />
        </NotificationProvider>
      );

      const addButton = screen.getByTestId('add-button');

      await act(async () => {
        addButton.click();
      });

      await waitFor(() => {
        expect(screen.getByTestId('notification-count')).toHaveTextContent('1');
      });

      // Advance timers by custom duration (1000ms)
      await act(async () => {
        jest.advanceTimersByTime(1000);
      });

      // Notification should be removed
      await waitFor(() => {
        expect(screen.getByTestId('notification-count')).toHaveTextContent('0');
      });
    });

    it('should generate unique ids for multiple notifications', async () => {
      const TestComponentWithMultiple = () => {
        const { notifications, addNotification } = useNotification();

        return (
          <div>
            <div data-testid="notification-count">{notifications.length}</div>
            <div data-testid="ids">
              {notifications.map((n) => (
                <span key={n.id} data-testid={`id-${n.id}`}>
                  {n.id}
                </span>
              ))}
            </div>
            <button
              onClick={() => {
                addNotification('First', 'success', 0);
                addNotification('Second', 'success', 0);
              }}
              data-testid="add-multiple"
            >
              Add Multiple
            </button>
          </div>
        );
      };

      render(
        <NotificationProvider>
          <TestComponentWithMultiple />
        </NotificationProvider>
      );

      const addButton = screen.getByTestId('add-multiple');

      await act(async () => {
        addButton.click();
      });

      await waitFor(() => {
        expect(screen.getByTestId('notification-count')).toHaveTextContent('2');
      });

      const idsContainer = screen.getByTestId('ids');
      const ids = idsContainer.querySelectorAll('[data-testid^="id-"]');
      const idValues = Array.from(ids).map((el) => el.textContent);

      expect(idValues.length).toBe(2);
      expect(idValues[0]).not.toBe(idValues[1]);
    });
  });

  describe('removeNotification', () => {
    it('should remove notification by id', async () => {
      render(
        <NotificationProvider>
          <TestComponent />
        </NotificationProvider>
      );

      const addAndRemoveButton = screen.getByTestId('add-and-remove');

      await act(async () => {
        addAndRemoveButton.click();
      });

      await waitFor(() => {
        expect(screen.getByTestId('notification-count')).toHaveTextContent('0');
      });
    });

    it('should not affect other notifications', async () => {
      const TestComponentWithRemove = () => {
        const { notifications, addNotification, removeNotification } = useNotification();
        const [firstId, setFirstId] = React.useState<string | null>(null);

        return (
          <div>
            <div data-testid="notification-count">{notifications.length}</div>
            <button
              onClick={() => {
                const id = addNotification('First', 'success', 0);
                setFirstId(id);
                addNotification('Second', 'success', 0);
              }}
              data-testid="add-two"
            >
              Add Two
            </button>
            <button
              onClick={() => {
                if (firstId) removeNotification(firstId);
              }}
              data-testid="remove-first"
            >
              Remove First
            </button>
          </div>
        );
      };

      render(
        <NotificationProvider>
          <TestComponentWithRemove />
        </NotificationProvider>
      );

      const addButton = screen.getByTestId('add-two');

      await act(async () => {
        addButton.click();
      });

      await waitFor(() => {
        expect(screen.getByTestId('notification-count')).toHaveTextContent('2');
      });

      const removeButton = screen.getByTestId('remove-first');

      await act(async () => {
        removeButton.click();
      });

      await waitFor(() => {
        expect(screen.getByTestId('notification-count')).toHaveTextContent('1');
      });
    });

    it('should handle removing non-existent notification gracefully', async () => {
      const TestComponentWithInvalidRemove = () => {
        const { notifications, removeNotification } = useNotification();

        return (
          <div>
            <div data-testid="notification-count">{notifications.length}</div>
            <button
              onClick={() => removeNotification('non-existent-id')}
              data-testid="remove-invalid"
            >
              Remove Invalid
            </button>
          </div>
        );
      };

      render(
        <NotificationProvider>
          <TestComponentWithInvalidRemove />
        </NotificationProvider>
      );

      const removeButton = screen.getByTestId('remove-invalid');

      await act(async () => {
        removeButton.click();
      });

      // Should not throw error and count should remain 0
      expect(screen.getByTestId('notification-count')).toHaveTextContent('0');
    });
  });

  describe('clearNotifications', () => {
    it('should clear all notifications', async () => {
      const TestComponentWithClear = () => {
        const { notifications, addNotification, clearNotifications } = useNotification();

        return (
          <div>
            <div data-testid="notification-count">{notifications.length}</div>
            <button
              onClick={() => {
                addNotification('First', 'success', 0);
                addNotification('Second', 'error', 0);
                addNotification('Third', 'warning', 0);
              }}
              data-testid="add-multiple"
            >
              Add Multiple
            </button>
            <button onClick={() => clearNotifications()} data-testid="clear">
              Clear
            </button>
          </div>
        );
      };

      render(
        <NotificationProvider>
          <TestComponentWithClear />
        </NotificationProvider>
      );

      const addButton = screen.getByTestId('add-multiple');

      await act(async () => {
        addButton.click();
      });

      await waitFor(() => {
        expect(screen.getByTestId('notification-count')).toHaveTextContent('3');
      });

      const clearButton = screen.getByTestId('clear');

      await act(async () => {
        clearButton.click();
      });

      await waitFor(() => {
        expect(screen.getByTestId('notification-count')).toHaveTextContent('0');
      });
    });

    it('should handle clearing empty notifications', async () => {
      const TestComponentWithClear = () => {
        const { notifications, clearNotifications } = useNotification();

        return (
          <div>
            <div data-testid="notification-count">{notifications.length}</div>
            <button onClick={() => clearNotifications()} data-testid="clear">
              Clear
            </button>
          </div>
        );
      };

      render(
        <NotificationProvider>
          <TestComponentWithClear />
        </NotificationProvider>
      );

      const clearButton = screen.getByTestId('clear');

      await act(async () => {
        clearButton.click();
      });

      // Should not throw error and count should remain 0
      expect(screen.getByTestId('notification-count')).toHaveTextContent('0');
    });
  });

  describe('notification types', () => {
    it('should support all notification types', async () => {
      const TestComponentWithTypes = () => {
        const { notifications, addNotification } = useNotification();

        return (
          <div>
            <div data-testid="notification-count">{notifications.length}</div>
            <div data-testid="types">
              {notifications.map((n) => (
                <span key={n.id} data-testid={`type-${n.type}`}>
                  {n.type}
                </span>
              ))}
            </div>
            <button
              onClick={() => {
                addNotification('Success', 'success', 0);
                addNotification('Error', 'error', 0);
                addNotification('Warning', 'warning', 0);
                addNotification('Info', 'info', 0);
              }}
              data-testid="add-all-types"
            >
              Add All Types
            </button>
          </div>
        );
      };

      render(
        <NotificationProvider>
          <TestComponentWithTypes />
        </NotificationProvider>
      );

      const addButton = screen.getByTestId('add-all-types');

      await act(async () => {
        addButton.click();
      });

      await waitFor(() => {
        expect(screen.getByTestId('notification-count')).toHaveTextContent('4');
      });

      expect(screen.getByTestId('type-success')).toBeInTheDocument();
      expect(screen.getByTestId('type-error')).toBeInTheDocument();
      expect(screen.getByTestId('type-warning')).toBeInTheDocument();
      expect(screen.getByTestId('type-info')).toBeInTheDocument();
    });
  });

  describe('notification properties', () => {
    it('should include all required properties', async () => {
      const TestComponentWithProperties = () => {
        const { notifications, addNotification } = useNotification();

        return (
          <div>
            <div data-testid="notifications">
              {notifications.map((n) => (
                <div key={n.id} data-testid={`notification-${n.id}`}>
                  <span data-testid={`id-${n.id}`}>{n.id}</span>
                  <span data-testid={`type-${n.id}`}>{n.type}</span>
                  <span data-testid={`message-${n.id}`}>{n.message}</span>
                  <span data-testid={`duration-${n.id}`}>{n.duration}</span>
                </div>
              ))}
            </div>
            <button
              onClick={() => addNotification('Test message', 'success', 5000)}
              data-testid="add-button"
            >
              Add
            </button>
          </div>
        );
      };

      render(
        <NotificationProvider>
          <TestComponentWithProperties />
        </NotificationProvider>
      );

      const addButton = screen.getByTestId('add-button');

      await act(async () => {
        addButton.click();
      });

      await waitFor(() => {
        const notificationDiv = screen.getByTestId('notifications').firstChild;
        expect(notificationDiv).toBeInTheDocument();
      });

      // Verify all properties are present
      const notificationDiv = screen.getByTestId('notifications').firstChild as HTMLElement;
      const id = notificationDiv.querySelector('[data-testid^="id-"]')?.textContent;
      const type = notificationDiv.querySelector('[data-testid^="type-"]')?.textContent;
      const message = notificationDiv.querySelector('[data-testid^="message-"]')?.textContent;
      const duration = notificationDiv.querySelector('[data-testid^="duration-"]')?.textContent;

      expect(id).toBeTruthy();
      expect(type).toBe('success');
      expect(message).toBe('Test message');
      expect(duration).toBe('5000');
    });
  });

  describe('multiple notifications', () => {
    it('should handle multiple concurrent notifications', async () => {
      const TestComponentWithMultiple = () => {
        const { notifications, addNotification } = useNotification();

        return (
          <div>
            <div data-testid="notification-count">{notifications.length}</div>
            <button
              onClick={() => {
                addNotification('First', 'success', 0);
                addNotification('Second', 'error', 0);
                addNotification('Third', 'warning', 0);
              }}
              data-testid="add-multiple"
            >
              Add Multiple
            </button>
          </div>
        );
      };

      render(
        <NotificationProvider>
          <TestComponentWithMultiple />
        </NotificationProvider>
      );

      const addButton = screen.getByTestId('add-multiple');

      await act(async () => {
        addButton.click();
      });

      await waitFor(() => {
        expect(screen.getByTestId('notification-count')).toHaveTextContent('3');
      });
    });

    it('should maintain notification order', async () => {
      const TestComponentWithOrder = () => {
        const { notifications, addNotification } = useNotification();

        return (
          <div>
            <div data-testid="messages">
              {notifications.map((n) => (
                <div key={n.id} data-testid={`message-${n.message}`}>
                  {n.message}
                </div>
              ))}
            </div>
            <button
              onClick={() => {
                addNotification('First', 'success', 0);
                addNotification('Second', 'error', 0);
                addNotification('Third', 'warning', 0);
              }}
              data-testid="add-multiple"
            >
              Add Multiple
            </button>
          </div>
        );
      };

      render(
        <NotificationProvider>
          <TestComponentWithOrder />
        </NotificationProvider>
      );

      const addButton = screen.getByTestId('add-multiple');

      await act(async () => {
        addButton.click();
      });

      await waitFor(() => {
        expect(screen.getByTestId('message-First')).toBeInTheDocument();
      });

      const messagesContainer = screen.getByTestId('messages');
      const messages = Array.from(messagesContainer.querySelectorAll('[data-testid^="message-"]')).map(
        (el) => el.textContent
      );

      expect(messages).toEqual(['First', 'Second', 'Third']);
    });
  });
});
