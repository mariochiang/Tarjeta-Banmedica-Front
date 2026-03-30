import { Injectable } from '@angular/core';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class ApiConfig {
  // ASA 28-02-2026 - Retorno la URL base de la API desde el environment (sin fallback hardcodeado)
  get baseUrl(): string {
    if (!environment.apiUrl) {
      throw new Error('NG_APP_API_URL no está configurada en las variables de entorno');
    }
    return environment.apiUrl;
  }

  readonly endpoints = {
    permisos: {
      lista: '/api/v1/permisos/lista',
      mandato: '/api/v1/permisos/mandato',
     // authorize: '/api/v1/autorizaciones/consentimiento/autorizar',
      authorize: '/api/v1/permisos/autorizar',
      revoke: '/api/v1/permisos/revocar'
    }
  } as const;
}
