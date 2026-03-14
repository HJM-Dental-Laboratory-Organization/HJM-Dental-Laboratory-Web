import { envConfig } from '../utils/env';

/**
 * Log levels
 */
export enum LogLevel {
  DEBUG = 'debug',
  INFO = 'info',
  WARN = 'warn',
  ERROR = 'error',
}

/**
 * Log entry interface
 */
export interface LogEntry {
  level: LogLevel;
  message: string;
  timestamp: string;
  data?: any;
  stack?: string;
}

/**
 * Logger service for structured logging
 */
class Logger {
  private logLevel: LogLevel;
  private isDevelopment: boolean;
  private logs: LogEntry[] = [];
  private maxLogs: number = 100;

  constructor() {
    this.logLevel = (envConfig.logLevel as LogLevel) || LogLevel.INFO;
    this.isDevelopment = envConfig.environment === 'development';
  }

  /**
   * Check if log level should be logged
   */
  private shouldLog(level: LogLevel): boolean {
    const levels = [LogLevel.DEBUG, LogLevel.INFO, LogLevel.WARN, LogLevel.ERROR];
    const currentLevelIndex = levels.indexOf(this.logLevel);
    const messageLevelIndex = levels.indexOf(level);
    return messageLevelIndex >= currentLevelIndex;
  }

  /**
   * Format log message with timestamp and level
   */
  private formatMessage(level: LogLevel, message: string): string {
    const timestamp = new Date().toISOString();
    return `[${timestamp}] [${level.toUpperCase()}] ${message}`;
  }

  /**
   * Store log entry in memory
   */
  private storeLog(entry: LogEntry): void {
    this.logs.push(entry);
    if (this.logs.length > this.maxLogs) {
      this.logs.shift();
    }
  }

  /**
   * Log debug message
   */
  debug(message: string, data?: any): void {
    if (!this.shouldLog(LogLevel.DEBUG)) return;

    const entry: LogEntry = {
      level: LogLevel.DEBUG,
      message,
      timestamp: new Date().toISOString(),
      data,
    };

    this.storeLog(entry);

    if (this.isDevelopment) {
      console.log(this.formatMessage(LogLevel.DEBUG, message), data);
    }
  }

  /**
   * Log info message
   */
  info(message: string, data?: any): void {
    if (!this.shouldLog(LogLevel.INFO)) return;

    const entry: LogEntry = {
      level: LogLevel.INFO,
      message,
      timestamp: new Date().toISOString(),
      data,
    };

    this.storeLog(entry);

    if (this.isDevelopment) {
      console.log(this.formatMessage(LogLevel.INFO, message), data);
    }
  }

  /**
   * Log warning message
   */
  warn(message: string, data?: any): void {
    if (!this.shouldLog(LogLevel.WARN)) return;

    const entry: LogEntry = {
      level: LogLevel.WARN,
      message,
      timestamp: new Date().toISOString(),
      data,
    };

    this.storeLog(entry);

    console.warn(this.formatMessage(LogLevel.WARN, message), data);
  }

  /**
   * Log error message
   */
  error(message: string, error?: Error | any, data?: any): void {
    if (!this.shouldLog(LogLevel.ERROR)) return;

    const stack = error instanceof Error ? error.stack : undefined;
    const entry: LogEntry = {
      level: LogLevel.ERROR,
      message,
      timestamp: new Date().toISOString(),
      data,
      stack,
    };

    this.storeLog(entry);

    console.error(this.formatMessage(LogLevel.ERROR, message), error, data);

    // Send to error tracking service in production
    if (!this.isDevelopment) {
      this.sendToErrorTracking(entry);
    }
  }

  /**
   * Send error to tracking service (e.g., Sentry, LogRocket)
   */
  private sendToErrorTracking(entry: LogEntry): void {
    // This would integrate with error tracking service
    // For now, just a placeholder
    try {
      // Example: Sentry.captureException(entry);
      // Example: LogRocket.captureException(entry);
    } catch (err) {
      // Silently fail to avoid infinite loops
    }
  }

  /**
   * Get all stored logs
   */
  getLogs(): LogEntry[] {
    return [...this.logs];
  }

  /**
   * Get logs filtered by level
   */
  getLogsByLevel(level: LogLevel): LogEntry[] {
    return this.logs.filter((log) => log.level === level);
  }

  /**
   * Clear all stored logs
   */
  clearLogs(): void {
    this.logs = [];
  }

  /**
   * Set log level
   */
  setLogLevel(level: LogLevel): void {
    this.logLevel = level;
  }

  /**
   * Get current log level
   */
  getLogLevel(): LogLevel {
    return this.logLevel;
  }

  /**
   * Export logs as JSON
   */
  exportLogs(): string {
    return JSON.stringify(this.logs, null, 2);
  }
}

/**
 * Create singleton logger instance
 */
export const logger = new Logger();

export default logger;
