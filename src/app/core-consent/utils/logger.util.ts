import { environment } from '../../../environments/environment';

export enum LogLevel {
  DEBUG = 'DEBUG',
  INFO = 'INFO',
  WARN = 'WARN',
  ERROR = 'ERROR'
}

class Logger {
  private log(level: LogLevel, message: string, data?: unknown): void {
    if (!environment.enableLogging) {
      return;
    }

    switch (level) {
      case LogLevel.DEBUG:
        console.debug(`[${level}] ${message}`, data || '');
        break;
      case LogLevel.INFO:
        console.info(`[${level}] ${message}`, data || '');
        break;
      case LogLevel.WARN:
        console.warn(`[${level}] ${message}`, data || '');
        break;
      case LogLevel.ERROR:
        console.error(`[${level}] ${message}`, data || '');
        break;
    }
  }

  debug(message: string, data?: unknown): void {
    this.log(LogLevel.DEBUG, message, data);
  }

  info(message: string, data?: unknown): void {
    this.log(LogLevel.INFO, message, data);
  }

  warn(message: string, data?: unknown): void {
    this.log(LogLevel.WARN, message, data);
  }

  error(message: string, data?: unknown): void {
    this.log(LogLevel.ERROR, message, data);
  }
}

export const logger = new Logger();
