import { Injectable } from '@angular/core';
import { HttpInterceptor, HttpRequest, HttpHandler, HttpEvent } from '@angular/common/http';
import { Observable } from 'rxjs';
import { finalize, catchError } from 'rxjs/operators';
import { throwError } from 'rxjs';
import { LoadingService } from '../services/loading.service';
import { logger } from '../utils/logger.util';

const shouldSkipLoading = (req: HttpRequest<any>): boolean => {
  const headerValue = req.headers.get('X-Skip-Loading');
  if (!headerValue) {
    return false;
  }
  return headerValue.toLowerCase() === 'true';
};

@Injectable()
export class HttpLoadingInterceptor implements HttpInterceptor {
  constructor(private loadingService: LoadingService) {}

  intercept(req: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
    const skipLoading = shouldSkipLoading(req);
    
    if (!skipLoading) {
      try {
        this.loadingService.setLoading(true);
      } catch (error) {
        logger.error('Error estableciendo estado de carga', error);
      }
    }

    return next.handle(req).pipe(
      catchError((error) => {
        return throwError(() => error);
      }),
      finalize(() => {
        if (!skipLoading) {
          try {
            this.loadingService.setLoading(false);
          } catch (error) {
            logger.error('Error limpiando estado de carga', error);
          }
        }
      })
    );
  }
}
