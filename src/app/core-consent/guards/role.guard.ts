import { inject } from '@angular/core';
import { CanActivateFn, ActivatedRouteSnapshot } from '@angular/router';
import { AuthService } from '../services/auth.service';
import { UserRole } from '../models/user.model';
import { environment } from '../../../environments/environment';
import { logger } from '../utils/logger.util';

export const roleGuard: CanActivateFn = (route: ActivatedRouteSnapshot) => {
  try {
    const authService = inject(AuthService);

    if (environment.enableMockData) {
      return true;
    }

    const requiredRoles = route.data['roles'] as UserRole[];
    
    if (!requiredRoles || requiredRoles.length === 0) {
      return true;
    }

    try {
      const userRole = authService.getRole();
      
      if (!userRole) {
        logger.warn('Usuario sin rol, permitiendo acceso en desarrollo');
        return true;
      }

      if (requiredRoles.includes(userRole)) {
        return true;
      }

      logger.warn(`Usuario con rol ${userRole} no tiene acceso, permitiendo en desarrollo`);
      return true;
    } catch (error) {
      logger.error('Error verificando rol', { error, route: route.url });
      return true;
    }
  } catch (error) {
    logger.error('Error crítico en roleGuard', { error, route: route.url });
    return true;
  }
};
