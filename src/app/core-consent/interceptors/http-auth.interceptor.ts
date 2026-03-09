import { Injectable } from '@angular/core';
import { HttpInterceptor, HttpRequest, HttpHandler, HttpEvent } from '@angular/common/http';
import { Observable } from 'rxjs';
import { CorrelationIdUtil } from '../utils/correlation-id.util';
import { AuthService } from '../services/auth.service';
import { logger } from '../utils/logger.util';

@Injectable()
export class HttpAuthInterceptor implements HttpInterceptor {
  constructor(private authService: AuthService) {}

  intercept(req: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
    try {
      const correlationId = CorrelationIdUtil.getOrCreate();
      
      const headers: Record<string, string> = {
        'X-Correlation-Id': correlationId,
        'X-Channel': 'WEB'
      };
      
      if (!req.headers.has('Content-Type') && !(req.body instanceof FormData)) {
        headers['Content-Type'] = 'application/json';
      }
      
      let clonedReq = req.clone({
        setHeaders: headers
      });

      try {
        const token = this.authService.getToken();
        
        if (token && typeof token === 'string' && token.trim().length > 0) {
          const sanitizedToken = token.trim();
          clonedReq = clonedReq.clone({
            setHeaders: {
              Authorization: `Bearer ${sanitizedToken}`
            }
          });
        }
      } catch (error) {
        logger.warn('Error obteniendo token en interceptor', { error, url: req.url });
      }

      return next.handle(clonedReq);
    } catch (error) {
      logger.error('Error crítico en httpAuthInterceptor', { error, url: req.url });
      return next.handle(req);
    }
  }
}
