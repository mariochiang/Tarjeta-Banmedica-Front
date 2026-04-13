import { Injectable } from '@angular/core';
import { HttpRequest, HttpHandler, HttpEvent, HttpInterceptor, HttpErrorResponse } from '@angular/common/http';
import { catchError } from 'rxjs/operators';
import { Observable, throwError } from 'rxjs';
import { SopSessionService } from '@banmedica-org/ng-son-of-pandora';
import { IpService } from './ip.service';
import { EmbeddedService } from './embedded.service';

@Injectable({
  providedIn: 'root'
})
export class InterceptorService implements HttpInterceptor {

  constructor(
    private sessionService: SopSessionService,
    private ipService:IpService,
    private embeddedService:EmbeddedService
  ) { }

  intercept(req: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
    
      const ip = this.ipService.getSyncIp();

    const token = this.sessionService.getToken();
    const moduleId = this.sessionService.getModuleId() ? this.sessionService.getModuleId() : '';
    const isapre = this.sessionService.getContext() ? this.sessionService.getContext() : '';
    let platform:'APP' | 'WEB' | 'MAA' = this.embeddedService.getIsApp()? 'APP':(this.embeddedService.isModuloAutoatencion()?'MAA':'WEB');
    let authReq;

    authReq = req.clone({
      headers: req.headers
        .set('x-isapre', isapre)
        .set('Authorization', `Bearer ${token}`)
        .set('x-module', moduleId)
        .set('x-ip',ip)
        .set('x-platform',platform)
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
