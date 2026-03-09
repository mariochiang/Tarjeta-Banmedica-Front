import { Observable, throwError, timer } from 'rxjs';
import { retry } from 'rxjs/operators';

export interface RetryConfig {
  maxRetries?: number;
  delay?: number;
  retryableStatusCodes?: number[];
}

export function retryWithBackoff<T>(config: RetryConfig = {}) {
  const {
    maxRetries = 3,
    delay = 1000,
    retryableStatusCodes = [500, 502, 503, 504]
  } = config;

  return (source: Observable<T>) =>
    source.pipe(
      retry({
        count: maxRetries,
        delay: (error: unknown, retryCount: number) => {
          const httpError = error as { status?: number };
          
          if (httpError.status && !retryableStatusCodes.includes(httpError.status)) {
            return throwError(() => error);
          }

          const backoffDelay = delay * Math.pow(2, retryCount - 1);
          return timer(backoffDelay);
        }
      })
    );
}
