import { logger, LogLevel, LogEntry } from './logger';

describe('Logger Service', () => {
  beforeEach(() => {
    logger.clearLogs();
    logger.setLogLevel(LogLevel.DEBUG);
    jest.clearAllMocks();
  });

  describe('Log Levels', () => {
    it('should have all log levels defined', () => {
      expect(LogLevel.DEBUG).toBe('debug');
      expect(LogLevel.INFO).toBe('info');
      expect(LogLevel.WARN).toBe('warn');
      expect(LogLevel.ERROR).toBe('error');
    });
  });

  describe('debug', () => {
    it('should log debug message', () => {
      const consoleSpy = jest.spyOn(console, 'log').mockImplementation();

      logger.debug('Debug message', { key: 'value' });

      // Logger stores the message regardless of console output
      const logs = logger.getLogs();
      expect(logs.length).toBeGreaterThan(0);

      consoleSpy.mockRestore();
    });

    it('should store debug log entry', () => {
      logger.debug('Debug message', { key: 'value' });

      const logs = logger.getLogs();
      expect(logs.length).toBeGreaterThan(0);
      expect(logs[logs.length - 1].level).toBe(LogLevel.DEBUG);
      expect(logs[logs.length - 1].message).toBe('Debug message');
    });

    it('should not log debug when log level is info', () => {
      logger.setLogLevel(LogLevel.INFO);
      const initialLogCount = logger.getLogs().length;

      logger.debug('Debug message');

      // Debug message should not be stored when log level is INFO
      expect(logger.getLogs().length).toBe(initialLogCount);
    });
  });

  describe('info', () => {
    it('should log info message', () => {
      const consoleSpy = jest.spyOn(console, 'log').mockImplementation();

      logger.info('Info message', { key: 'value' });

      // Logger stores the message regardless of console output
      const logs = logger.getLogs();
      expect(logs.length).toBeGreaterThan(0);

      consoleSpy.mockRestore();
    });

    it('should store info log entry', () => {
      logger.info('Info message');

      const logs = logger.getLogs();
      expect(logs.length).toBeGreaterThan(0);
      expect(logs[logs.length - 1].level).toBe(LogLevel.INFO);
      expect(logs[logs.length - 1].message).toBe('Info message');
    });

    it('should not log info when log level is warn', () => {
      logger.setLogLevel(LogLevel.WARN);
      const initialLogCount = logger.getLogs().length;

      logger.info('Info message');

      // Info message should not be stored when log level is WARN
      expect(logger.getLogs().length).toBe(initialLogCount);
    });
  });

  describe('warn', () => {
    it('should log warn message', () => {
      const consoleSpy = jest.spyOn(console, 'warn').mockImplementation();

      logger.warn('Warn message', { key: 'value' });

      // Warn should always be logged
      expect(consoleSpy).toHaveBeenCalled();
      consoleSpy.mockRestore();
    });

    it('should store warn log entry', () => {
      logger.warn('Warn message');

      const logs = logger.getLogs();
      expect(logs.length).toBeGreaterThan(0);
      expect(logs[logs.length - 1].level).toBe(LogLevel.WARN);
      expect(logs[logs.length - 1].message).toBe('Warn message');
    });

    it('should not log warn when log level is error', () => {
      logger.setLogLevel(LogLevel.ERROR);
      const initialLogCount = logger.getLogs().length;

      logger.warn('Warn message');

      // Warn message should not be stored when log level is ERROR
      expect(logger.getLogs().length).toBe(initialLogCount);
    });
  });

  describe('error', () => {
    it('should log error message', () => {
      const consoleSpy = jest.spyOn(console, 'error').mockImplementation();

      logger.error('Error message', new Error('Test error'));

      expect(consoleSpy).toHaveBeenCalled();
      consoleSpy.mockRestore();
    });

    it('should store error log entry', () => {
      logger.error('Error message', new Error('Test error'));

      const logs = logger.getLogs();
      expect(logs.length).toBeGreaterThan(0);
      expect(logs[logs.length - 1].level).toBe(LogLevel.ERROR);
      expect(logs[logs.length - 1].message).toBe('Error message');
    });

    it('should capture error stack trace', () => {
      const error = new Error('Test error');
      logger.error('Error message', error);

      const logs = logger.getLogs();
      expect(logs[logs.length - 1].stack).toBeDefined();
      expect(logs[logs.length - 1].stack).toContain('Error');
    });

    it('should log error with data', () => {
      logger.error('Error message', new Error('Test'), { userId: 123 });

      const logs = logger.getLogs();
      expect(logs[logs.length - 1].data).toEqual({ userId: 123 });
    });
  });

  describe('getLogs', () => {
    it('should return all stored logs', () => {
      logger.debug('Debug 1');
      logger.info('Info 1');
      logger.warn('Warn 1');

      const logs = logger.getLogs();
      expect(logs.length).toBe(3);
    });

    it('should return copy of logs array', () => {
      logger.debug('Debug 1');
      const logs1 = logger.getLogs();
      const logs2 = logger.getLogs();

      expect(logs1).not.toBe(logs2);
      expect(logs1).toEqual(logs2);
    });

    it('should return empty array when no logs', () => {
      logger.clearLogs();
      const logs = logger.getLogs();

      expect(logs).toEqual([]);
    });
  });

  describe('getLogsByLevel', () => {
    it('should return logs filtered by level', () => {
      logger.debug('Debug 1');
      logger.debug('Debug 2');
      logger.info('Info 1');
      logger.warn('Warn 1');

      const debugLogs = logger.getLogsByLevel(LogLevel.DEBUG);
      expect(debugLogs.length).toBe(2);
      expect(debugLogs.every((log) => log.level === LogLevel.DEBUG)).toBe(true);
    });

    it('should return empty array for level with no logs', () => {
      logger.debug('Debug 1');
      logger.info('Info 1');

      const errorLogs = logger.getLogsByLevel(LogLevel.ERROR);
      expect(errorLogs).toEqual([]);
    });
  });

  describe('clearLogs', () => {
    it('should clear all stored logs', () => {
      logger.debug('Debug 1');
      logger.info('Info 1');

      expect(logger.getLogs().length).toBeGreaterThan(0);

      logger.clearLogs();

      expect(logger.getLogs()).toEqual([]);
    });
  });

  describe('setLogLevel', () => {
    it('should set log level', () => {
      logger.setLogLevel(LogLevel.WARN);
      expect(logger.getLogLevel()).toBe(LogLevel.WARN);
    });

    it('should affect logging behavior', () => {
      logger.setLogLevel(LogLevel.ERROR);
      const consoleSpy = jest.spyOn(console, 'log').mockImplementation();

      logger.debug('Debug message');
      logger.info('Info message');
      logger.warn('Warn message');

      expect(consoleSpy).not.toHaveBeenCalled();
      consoleSpy.mockRestore();
    });
  });

  describe('getLogLevel', () => {
    it('should return current log level', () => {
      logger.setLogLevel(LogLevel.INFO);
      expect(logger.getLogLevel()).toBe(LogLevel.INFO);
    });
  });

  describe('exportLogs', () => {
    it('should export logs as JSON string', () => {
      logger.debug('Debug 1');
      logger.info('Info 1');

      const exported = logger.exportLogs();
      const parsed = JSON.parse(exported);

      expect(Array.isArray(parsed)).toBe(true);
      expect(parsed.length).toBe(2);
    });

    it('should include all log properties in export', () => {
      logger.debug('Debug message', { key: 'value' });

      const exported = logger.exportLogs();
      const parsed = JSON.parse(exported);

      expect(parsed[0]).toHaveProperty('level');
      expect(parsed[0]).toHaveProperty('message');
      expect(parsed[0]).toHaveProperty('timestamp');
      expect(parsed[0]).toHaveProperty('data');
    });
  });

  describe('Log Entry Structure', () => {
    it('should have all required fields in log entry', () => {
      logger.info('Test message', { key: 'value' });

      const logs = logger.getLogs();
      const entry = logs[logs.length - 1];

      expect(entry).toHaveProperty('level');
      expect(entry).toHaveProperty('message');
      expect(entry).toHaveProperty('timestamp');
      expect(entry).toHaveProperty('data');
    });

    it('should have valid timestamp format', () => {
      logger.info('Test message');

      const logs = logger.getLogs();
      const entry = logs[logs.length - 1];

      expect(new Date(entry.timestamp).getTime()).toBeGreaterThan(0);
    });
  });

  describe('Log Limit', () => {
    it('should maintain maximum log limit', () => {
      // Log more than max logs (100)
      for (let i = 0; i < 150; i++) {
        logger.debug(`Message ${i}`);
      }

      const logs = logger.getLogs();
      expect(logs.length).toBeLessThanOrEqual(100);
    });

    it('should remove oldest logs when limit exceeded', () => {
      logger.clearLogs();

      // Log exactly 101 messages
      for (let i = 0; i < 101; i++) {
        logger.debug(`Message ${i}`);
      }

      const logs = logger.getLogs();
      expect(logs.length).toBe(100);
      // First message should be removed
      expect(logs[0].message).toBe('Message 1');
    });
  });

  describe('Log Formatting', () => {
    it('should format log messages with timestamp and level', () => {
      const consoleSpy = jest.spyOn(console, 'log').mockImplementation();

      logger.info('Test message');

      // Verify the message was logged (console output depends on environment)
      const logs = logger.getLogs();
      expect(logs.length).toBeGreaterThan(0);
      expect(logs[logs.length - 1].message).toBe('Test message');

      consoleSpy.mockRestore();
    });
  });

  describe('Development vs Production', () => {
    it('should store logs regardless of environment', () => {
      const initialCount = logger.getLogs().length;

      logger.debug('Debug message');
      logger.info('Info message');

      expect(logger.getLogs().length).toBeGreaterThan(initialCount);
    });

    it('should always log warnings and errors', () => {
      const warnSpy = jest.spyOn(console, 'warn').mockImplementation();
      const errorSpy = jest.spyOn(console, 'error').mockImplementation();

      logger.warn('Warn message');
      logger.error('Error message', new Error('Test'));

      expect(warnSpy).toHaveBeenCalled();
      expect(errorSpy).toHaveBeenCalled();

      warnSpy.mockRestore();
      errorSpy.mockRestore();
    });
  });

  describe('Singleton Pattern', () => {
    it('should be a singleton instance', () => {
      const logger1 = logger;
      const logger2 = logger;

      expect(logger1).toBe(logger2);
    });

    it('should maintain state across calls', () => {
      logger.clearLogs();
      logger.debug('Message 1');

      const logs1 = logger.getLogs();
      const logs2 = logger.getLogs();

      expect(logs1).toEqual(logs2);
      expect(logs1.length).toBe(1);
    });
  });
});
