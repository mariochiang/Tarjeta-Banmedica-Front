import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams, HttpHeaders, HttpErrorResponse } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { ApiConfig } from '../config/api.config';
import { extractStructuredError } from '../../shared/utils/error-handler.util';
import { ValidationUtil } from '../../shared/utils/validation.util';
import { logger } from '../utils/logger.util';

@Injectable({
  providedIn: 'root'
})
export abstract class BaseApiService {
  protected readonly http = inject(HttpClient);
  protected readonly apiConfig = inject(ApiConfig);

  protected buildUrl(endpoint: string): string {
    return `${this.apiConfig.baseUrl}${endpoint}`;
  }

  protected handleError<T>(error: HttpErrorResponse): Observable<T> {
    const structuredError = extractStructuredError(error);
    return throwError(() => structuredError);
  }

  protected get<T>(endpoint: string, params?: Record<string, string | number | boolean>): Observable<T> {
    try {
      if (!endpoint || typeof endpoint !== 'string') {
        throw new Error('Endpoint inválido');
      }

      let httpParams = new HttpParams();
      
      if (params) {
        try {
          Object.keys(params).forEach(key => {
            if (params[key] !== null && params[key] !== undefined) {
              const sanitizedKey = key.trim();
              const sanitizedValue = String(params[key]).trim();
              if (sanitizedKey && sanitizedValue) {
                httpParams = httpParams.set(sanitizedKey, sanitizedValue);
              }
            }
          });
        } catch (error) {
          throw new Error('Error sanitizando parámetros');
        }
      }

      const url = this.buildUrl(endpoint);
      return this.http.get<T>(url, { params: httpParams }).pipe(
        catchError((error: HttpErrorResponse) => this.handleError<T>(error))
      );
    } catch (error) {
      return throwError(() => ({
        error: 'Error en petición GET',
        message: 'Ha ocurrido un error al procesar la solicitud',
        originalError: error
      }));
    }
  }

  protected post<T>(endpoint: string, body?: unknown, headers?: HttpHeaders): Observable<T> {
    try {
      if (!endpoint || typeof endpoint !== 'string') {
        throw new Error('Endpoint inválido');
      }

      if (body) {
        const validation = ValidationUtil.validateObject(body);
        if (!validation.valid) {
          throw new Error(validation.error || 'Body inválido');
        }
      }

      const url = this.buildUrl(endpoint);
      return this.http.post<T>(url, body, { headers }).pipe(
        catchError((error: HttpErrorResponse) => this.handleError<T>(error))
      );
    } catch (error) {
      return throwError(() => ({
        error: 'Error en petición POST',
        message: 'Ha ocurrido un error al procesar la solicitud',
        originalError: error
      }));
    }
  }

  protected put<T>(endpoint: string, body?: unknown): Observable<T> {
    try {
      if (!endpoint || typeof endpoint !== 'string') {
        throw new Error('Endpoint inválido');
      }

      if (body) {
        const validation = ValidationUtil.validateObject(body);
        if (!validation.valid) {
          throw new Error(validation.error || 'Body inválido');
        }
      }

      const url = this.buildUrl(endpoint);
      return this.http.put<T>(url, body).pipe(
        catchError((error: HttpErrorResponse) => this.handleError<T>(error))
      );
    } catch (error) {
      return throwError(() => ({
        error: 'Error en petición PUT',
        message: 'Ha ocurrido un error al procesar la solicitud',
        originalError: error
      }));
    }
  }

  protected patch<T>(endpoint: string, body?: unknown): Observable<T> {
    try {
      if (!endpoint || typeof endpoint !== 'string') {
        throw new Error('Endpoint inválido');
      }

      if (body) {
        const validation = ValidationUtil.validateObject(body);
        if (!validation.valid) {
          throw new Error(validation.error || 'Body inválido');
        }
      }

      const url = this.buildUrl(endpoint);
      return this.http.patch<T>(url, body).pipe(
        catchError((error: HttpErrorResponse) => this.handleError<T>(error))
      );
    } catch (error) {
      return throwError(() => ({
        error: 'Error en petición PATCH',
        message: 'Ha ocurrido un error al procesar la solicitud',
        originalError: error
      }));
    }
  }

  protected delete<T>(endpoint: string): Observable<T> {
    try {
      if (!endpoint || typeof endpoint !== 'string') {
        throw new Error('Endpoint inválido');
      }

      const url = this.buildUrl(endpoint);
      return this.http.delete<T>(url).pipe(
        catchError((error: HttpErrorResponse) => this.handleError<T>(error))
      );
    } catch (error) {
      return throwError(() => ({
        error: 'Error en petición DELETE',
        message: 'Ha ocurrido un error al procesar la solicitud',
        originalError: error
      }));
    }
  }
}
