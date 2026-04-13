import { Injectable, inject } from '@angular/core';
import { Observable, of, delay, throwError, map, timer, timeout, shareReplay, Subject } from 'rxjs';
import { catchError, take } from 'rxjs/operators';
import { 
  Consent, 
  ConsentStatus, 
  ConsentType, 
  ConsentRequest, 
  ConsentResponse,
  ConsentCatalogStatus,
  ConsentRegistryStatus
} from '../domain/consent.model';
import { BaseApiService } from '../../../core-consent/services/base-api.service';
import { environment } from '../../../../environments/environment';
import { extractStructuredError } from '../../../shared/utils/error-handler.util';
import { PermisoDto } from '../domain/dto/permiso.dto';
import { MandatoDto } from '../domain/dto/mandato.dto';
import { AutorizarRequestDto, RevocarRequestDto, ConsentimientoResponseDto } from '../domain/dto/consentimiento.dto';
import { ConsentMapper } from '../domain/mappers/consent.mapper';
import { retryWithBackoff } from '../../../shared/utils/rxjs-operators';
import { PdfMockUtil } from '../utils/pdf-mock.util';
import { ValidationUtil } from '../../../shared/utils/validation.util';
import { SecurityUtil } from '../../../shared/utils/security.util';
import { logger } from '../../../core-consent/utils/logger.util';

@Injectable({
  providedIn: 'root'
})
export class ConsentService extends BaseApiService {
  private consentsCache$?: Observable<Consent[]>;
  private cacheInvalidation$ = new Subject<void>();
  private inFlightOperations = new Set<string>();

  private mockConsents: Consent[] = [
    new Consent({
      token: 'token-1',
      id: '1',
      idTipoConsentimiento: 1,
      type: ConsentType.DIGITAL_BENEFITS_CARD,
      nombre: 'Tarjeta Digital de Beneficios',
      descripcion: 'Te permite acceder a beneficios y descuentos en establecimientos en convenio con Isapre Banmédica. No tiene costo, no requiere tarjeta física y puedes eliminarla cuando quieras.',
      estado_cons: ConsentCatalogStatus.ACTIVO,
      estado_registro: ConsentRegistryStatus.NO_AUTORIZADO,
      status: ConsentStatus.NOT_AUTHORIZED,
      icon: 'card',
      mandateText: `CONSENTIMIENTO PARA TARJETA DIGITAL DE BENEFICIOS

Al autorizar este consentimiento, usted acepta que Isapre Banmédica:

1. Genere y active una tarjeta digital de beneficios asociada a su cuenta.
2. Comparta información necesaria con establecimientos en convenio para validar sus beneficios.
3. Procese y almacene datos de transacciones relacionadas con el uso de la tarjeta.
4. Envíe notificaciones sobre beneficios disponibles y actualizaciones del servicio.

Este servicio es gratuito y puede ser revocado en cualquier momento desde la sección "Administrar tus permisos".

Al marcar la casilla "Acepto", usted confirma que ha leído, entendido y acepta los términos y condiciones descritos anteriormente.`,
      createdAt: new Date('2024-01-15'),
      updatedAt: new Date('2024-01-15')
    }),
    new Consent({
      token: 'token-2',
      id: '2',
      idTipoConsentimiento: 2,
      type: ConsentType.EASY_REIMBURSEMENT,
      nombre: 'Reembolso Fácil',
      descripcion: 'Permite que tu reembolso de atención ambulatoria, una vez aprobado por la isapre, se gestione directamente con Help Seguros, sin tener que volver a enviar toda la documentación. No aplica para seguros de vida ni reembolsos hospitalarios.',
      estado_cons: ConsentCatalogStatus.ACTIVO,
      estado_registro: ConsentRegistryStatus.AUTORIZADO,
      status: ConsentStatus.AUTHORIZED,
      icon: 'lightbulb',
      mandateText: `CONSENTIMIENTO PARA REEMBOLSO FÁCIL

Al autorizar este consentimiento, usted acepta que Isapre Banmédica:

1. Comparta información de reembolsos aprobados con Help Seguros para la gestión directa del proceso.
2. Transfiera documentación médica necesaria para el procesamiento del reembolso.
3. Procese y almacene datos relacionados con su atención ambulatoria.
4. Facilite la comunicación entre Isapre Banmédica y Help Seguros para agilizar el proceso de reembolso.

Este servicio aplica únicamente para reembolsos de atención ambulatoria. No aplica para seguros de vida ni reembolsos hospitalarios.

Puede ser revocado en cualquier momento desde la sección "Administrar tus permisos".

Al marcar la casilla "Acepto", usted confirma que ha leído, entendido y acepta los términos y condiciones descritos anteriormente.`,
      authorizedAt: new Date('2024-01-10'),
      createdAt: new Date('2024-01-10'),
      updatedAt: new Date('2024-01-10')
    }),
    new Consent({
      token: 'token-3',
      id: '3',
      idTipoConsentimiento: 3,
      type: ConsentType.ELECTRONIC_PRESCRIPTION_GES,
      nombre: 'Receta médica electrónica (GES)',
      descripcion: 'Permite que el envío electrónico de tus recetas GES sea directo desde Isapre Banmédica a la farmacia en convenio, facilitando el acceso oportuno y seguro de tus medicamentos, reduciendo errores en la prescripción y mejorando su disponibilidad.',
      estado_cons: ConsentCatalogStatus.ACTIVO,
      estado_registro: ConsentRegistryStatus.AUTORIZADO,
      status: ConsentStatus.AUTHORIZED,
      icon: 'prescription',
      mandateText: `CONSENTIMIENTO PARA RECETA MÉDICA ELECTRÓNICA (GES)

Al autorizar este consentimiento, usted acepta que Isapre Banmédica:

1. Transmita electrónicamente sus recetas médicas GES directamente a farmacias en convenio.
2. Comparta información médica necesaria para la validación y dispensación de medicamentos.
3. Procese y almacene datos relacionados con sus prescripciones GES.
4. Facilite la comunicación entre el sistema de salud y las farmacias para mejorar la disponibilidad de medicamentos.

Este servicio está diseñado para:
- Facilitar el acceso oportuno y seguro a sus medicamentos.
- Reducir errores en la prescripción.
- Mejorar la disponibilidad de medicamentos en farmacias en convenio.

Puede ser revocado en cualquier momento desde la sección "Administrar tus permisos".

Al marcar la casilla "Acepto", usted confirma que ha leído, entendido y acepta los términos y condiciones descritos anteriormente.`,
      authorizedAt: new Date('2024-01-08'),
      createdAt: new Date('2024-01-08'),
      updatedAt: new Date('2024-01-08')
    })
  ];

  getConsents(): Observable<Consent[]> {
    if (environment.enableMockData) {
      return of([...this.mockConsents]).pipe(delay(500));
    }

    if (!this.consentsCache$) {
      this.consentsCache$ = this.fetchConsents().pipe(
        shareReplay({ bufferSize: 1, refCount: true })
      );
    }

    this.cacheInvalidation$.subscribe(() => {
      this.consentsCache$ = undefined;
    });

    return this.consentsCache$;
  }

  private fetchConsents(): Observable<Consent[]> {
    try {
      return this.get<PermisoDto[]>(this.apiConfig.endpoints.permisos.lista).pipe(
        timeout(10000),
        retryWithBackoff({ maxRetries: 2, delay: 500 }),
        map(permisos => {
          try {
            if (!Array.isArray(permisos)) {
              logger.error('Response no es un array', { permisos });
              return [];
            }

            return permisos
              .filter(p => {
                try {
                  return p && typeof p === 'object' && p.token && p.nombre;
                } catch {
                  logger.warn('Permiso inválido filtrado', { p });
                  return false;
                }
              })
              .map(p => {
                try {
                  return ConsentMapper.fromPermisoDto(p);
                } catch (error) {
                  logger.error('Error mapeando permiso', { error, p });
                  throw error;
                }
              })
              .sort((a, b) => {
                try {
                  return a.createdAt.getTime() - b.createdAt.getTime();
                } catch {
                  return 0;
                }
              });
          } catch (error) {
            logger.error('Error procesando lista de permisos', { error });
            throw error;
          }
        }),
        catchError(error => {
          logger.error('Error obteniendo consentimientos', { error });
          const structuredError = extractStructuredError(error);
          return throwError(() => structuredError);
        })
      );
    } catch (error) {
      logger.error('Error crítico en fetchConsents', { error });
      return throwError(() => ({
        error: 'Error al obtener consentimientos',
        message: 'Ha ocurrido un error inesperado',
        originalError: error
      }));
    }
  }

  invalidateCache(): void {
    this.cacheInvalidation$.next();
  }

  getMandate(token: string): Observable<{ content: string; mimeType?: string; url?: string }> {
    try {
      const tokenValidation = ValidationUtil.validateToken(token);
      if (!tokenValidation.valid) {
        logger.warn('Token inválido en getMandate', { token, error: tokenValidation.error });
        return throwError(() => ({ 
          error: 'Token inválido', 
          message: tokenValidation.error || 'Token de consentimiento inválido' 
        }));
      }

      const sanitizedToken = ValidationUtil.sanitizeString(token);

      if (environment.enableMockData) {
        try {
          const consent = this.mockConsents.find(c => c.token === sanitizedToken || c.id === sanitizedToken);
          if (consent) {
            const pdfBase64 = PdfMockUtil.generateMockPdfBase64(
              consent.nombre,
              consent.mandateText || consent.descripcion || ''
            );
            return of({ 
              content: pdfBase64, 
              mimeType: environment.pdfDefaultMimeType 
            }).pipe(delay(300));
          }
          return throwError(() => ({ 
            error: 'Mandato no encontrado', 
            message: 'No se encontró consentimiento con el token proporcionado' 
          }));
        } catch (error) {
          logger.error('Error en mock getMandate', { error, token: sanitizedToken });
          return throwError(() => ({ 
            error: 'Error al obtener mandato', 
            message: 'Ha ocurrido un error inesperado' 
          }));
        }
      }

      const safeToken = SecurityUtil.sanitizeUrlParam(sanitizedToken);
      return this.get<MandatoDto>(
        this.apiConfig.endpoints.permisos.mandato,
        { token: safeToken }
      ).pipe(
        timeout(10000),
        retryWithBackoff({ maxRetries: 2, delay: 500 }),
        map(response => {
          try {
            if (!response || typeof response !== 'object') {
              logger.error('Response inválido en getMandate', { response });
              throw new Error('Response inválido del servidor');
            }

            const blob = response.blob;
            if (!blob || typeof blob !== 'string') {
              logger.error('Blob inválido en getMandate', { blob });
              throw new Error('Documento no disponible');
            }

            if (blob.length > 10 * 1024 * 1024) {
              logger.warn('Mandato excede tamaño máximo', { size: blob.length });
              throw new Error('Documento demasiado grande');
            }

            return { 
              content: blob, 
              mimeType: environment.pdfDefaultMimeType,
              url: undefined
            };
          } catch (error) {
            logger.error('Error procesando mandato', { error, response });
            throw error;
          }
        }),
        catchError(error => {
          logger.error('Error obteniendo mandato', { error, token: safeToken });
          const structuredError = extractStructuredError(error);
          
          if (error.status === 404) {
            return throwError(() => ({
              ...structuredError,
              message: 'El documento del mandato no fue encontrado. Por favor, contacta a soporte.'
            }));
          }
          if (error.status === 410) {
            return throwError(() => ({
              ...structuredError,
              message: 'El documento del mandato ha expirado. Por favor, solicita una nueva autorización.'
            }));
          }
          if (error.status === 413) {
            return throwError(() => ({
              ...structuredError,
              message: 'El documento del mandato es demasiado grande para descargar.'
            }));
          }
          
          return throwError(() => structuredError);
        })
      );
    } catch (error) {
      logger.error('Error crítico en getMandate', { error, token });
      return throwError(() => ({
        error: 'Error al obtener mandato',
        message: 'Ha ocurrido un error inesperado',
        originalError: error
      }));
    }
  }

}
