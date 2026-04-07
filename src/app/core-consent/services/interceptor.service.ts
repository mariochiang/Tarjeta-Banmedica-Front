import { Injectable } from '@angular/core';
import { HttpRequest, HttpHandler, HttpEvent, HttpInterceptor, HttpErrorResponse } from '@angular/common/http';
import { catchError } from 'rxjs/operators';
import { Observable, throwError } from 'rxjs';
import { SopSessionService } from '@banmedica-org/ng-son-of-pandora';

@Injectable({
  providedIn: 'root'
})
export class InterceptorService implements HttpInterceptor {

  constructor(
    private sessionService: SopSessionService,
  ) { }

  intercept(req: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {

    const token = this.sessionService.getToken();
    const moduleId = this.sessionService.getModuleId() ? this.sessionService.getModuleId() : '';
    const isapre = this.sessionService.getContext() ? this.sessionService.getContext() : '';
    let authReq;

    authReq = req.clone({
      headers: req.headers
        .set('x-isapre', isapre)
        .set('Authorization', `Bearer ${token}`)
        .set('x-module', moduleId)
    });
    return next.handle(authReq)
    .pipe(
      catchError(err => {
        if (err instanceof HttpErrorResponse && err.status === 0) {
        } else if (err instanceof HttpErrorResponse && err.status === 401) {

        }
        return throwError(err);
      })
    );

  }

}
