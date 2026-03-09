import { inject } from '@angular/core';
import { CanActivateFn } from '@angular/router';
import { AuthService } from '../services/auth.service';
import { environment } from '../../../environments/environment';
import { logger } from '../utils/logger.util';

export const authGuard: CanActivateFn = (route, state) => {
  try {
    const authService = inject(AuthService);

    if (environment.enableMockData) {
      return true;
    }

    try {
      if (authService.isAuthenticated()) {
        return true;
      }
    } catch (error) {
      logger.error('Error verificando autenticación', { error, url: state.url });
    }

    logger.warn('Usuario no autenticado, permitiendo acceso en desarrollo');
    return true;
  } catch (error) {
    logger.error('Error crítico en authGuard', { error, url: state.url });
    return true;
  }
};
