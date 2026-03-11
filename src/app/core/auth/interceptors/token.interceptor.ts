import { inject, Injectable } from '@angular/core';
import { HttpEvent, HttpHandler, HttpInterceptor, HttpRequest, HttpErrorResponse } from '@angular/common/http';
import { catchError } from 'rxjs/operators';
import { Observable, throwError } from 'rxjs';
import { SopSessionService } from '@banmedica-org/ng-son-of-pandora';
import { environment } from '../../../../environments/environment';
import { UserService } from '../services/user/user.service';
import { AuthService } from '../services/user/auth.service';
import { Guid } from 'guid-ts';
import { STORAGE_KEYS } from '../../../shared/enums/storageKeys';

@Injectable({
  providedIn: 'root'
})
export class TokenInterceptor implements TokenInterceptor, HttpInterceptor {

  private isCalled = false;
  private isExecutive = false;
  private sessionService: SopSessionService = inject(SopSessionService);
  private authService: AuthService = inject(AuthService);
  private userService: UserService = inject(UserService);

  constructor() {
  }

  intercept(req: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
    if ( !this.userService.getUser() && !this.isCalled ) {
      this.initializeUser();
    }

    const token = this.sessionService.getToken() ?? '';
    const moduleId = req.headers.get('x-module') ?? this.sessionService.getModuleId() ?? '';
    const isapre = req.headers.get('x-isapre') ?? environment?.ISAPRE ?? '';

    const authReq = req.clone({
      headers: req.headers
        .append('Authorization', `Bearer ${token}`)
        .append('x-module', String(moduleId))
        .append('x-isapre', String(isapre))
        .append('traceability', Guid.newGuid().toString())
    });

    return next.handle(authReq).pipe(
      catchError((error: HttpErrorResponse) => {
        console.error('Request error:', error);
        return throwError(() => error);
      })
    );
  }

  private async initializeUser(): Promise<void> {
    this.isCalled = true;
    this.isExecutive = false;
    await this.setUser();
    await this.setExecutive();
  }

  private async setUser(): Promise<void> {
    try {
      const user = await this.sessionService.getStorageKeyAsync(STORAGE_KEYS.AFILIADO);
      if (user != null) {
        this.authService.setUser(user);
      }
    } catch ( error ) {
      console.error('Error setting user:', error);
    }
  }

  private async setExecutive(): Promise<void> {
    try {
      const executive = await this.sessionService.getStorageKeyAsync(STORAGE_KEYS.EJECUTIVO);
      if (executive != null) {
        this.authService.setExecutive(executive);
      }
      this.isExecutive = !!executive;
    } catch ( error ) {
      this.isExecutive = false;
      console.error('No existe Ejecutivo:', error);
    }
  }
}
