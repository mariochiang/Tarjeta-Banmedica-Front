import { Injectable } from '@angular/core';
import { HttpInterceptor, HttpRequest, HttpHandler, HttpEvent, HttpErrorResponse } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { ErrorNotificationService } from '../services/error-notification.service';
import { extractErrorMessage, extractStructuredError, isNetworkError } from '../../shared/utils/error-handler.util';
import { getErrorConfig } from '../utils/error-codes.util';
import { logger } from '../utils/logger.util';
import { CorrelationIdUtil } from '../utils/correlation-id.util';

const shouldSkipNotification = (req: HttpRequest<any>): boolean => {
  const headerValue = req.headers.get('X-Skip-Error-Notification');
  return headerValue?.toLowerCase() === 'true';
};

@Injectable()
export class HttpErrorInterceptor implements HttpInterceptor {
  constructor(private errorNotificationService: ErrorNotificationService) {}

  intercept(req: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
    const skipNotification = shouldSkipNotification(req);
    const correlationId = req.headers.get('X-Correlation-Id') || CorrelationIdUtil.getOrCreate();

    return next.handle(req).pipe(
      catchError((error: HttpErrorResponse) => {
        const structuredError = extractStructuredError(error);
        const errorMessage = structuredError.message;
        
        const logContext = {
          correlationId,
          url: error.url,
          method: req.method,
          status: error.status,
          feature: 'consent',
          action: req.url?.includes('autorizar') ? 'authorize' : req.url?.includes('revocar') ? 'revoke' : 'unknown'
        };
        
        if (isNetworkError(error)) {
          logger.error('Network Error', {
            ...logContext,
            message: error.message
          });
          
          if (!skipNotification) {
            const userMessage = `Error de conexión. Por favor, verifica tu conexión a internet. Código de referencia: ${correlationId}`;
            this.errorNotificationService.showError(userMessage);
          }
        } else if (error.status) {
          const errorConfig = getErrorConfig(error.status);
          
          if (errorConfig) {
            const logMessage = `HTTP ${error.status}: ${errorMessage}`;
            
            if (errorConfig.logLevel === 'error') {
              logger.error(logMessage, {
                ...logContext,
                errorCode: error.error?.code
              });
            } else {
              logger.warn(logMessage, {
                ...logContext,
                errorCode: error.error?.code
              });
            }
            
            if (!skipNotification && errorConfig.shouldNotify) {
              const notificationMessage = `${errorConfig.message || errorMessage} Código de referencia: ${correlationId}`;
              this.errorNotificationService.showError(notificationMessage);
            }
          } else {
            logger.warn(`Unhandled HTTP ${error.status}`, {
              ...logContext,
              message: errorMessage,
              errorCode: error.error?.code
            });
            
            if (!skipNotification) {
              const userMessage = `${errorMessage} Código de referencia: ${correlationId}`;
              this.errorNotificationService.showError(userMessage);
            }
          }
        } else {
          logger.error('Unknown Error', {
            ...logContext,
            message: errorMessage
          });
          
          if (!skipNotification) {
            const userMessage = `${errorMessage} Código de referencia: ${correlationId}`;
            this.errorNotificationService.showError(userMessage);
          }
        }

        return throwError(() => ({
          ...structuredError,
          correlationId
        }));
      })
    );
  }
}
