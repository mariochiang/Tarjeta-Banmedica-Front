import { Injectable, inject } from '@angular/core';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { lastValueFrom, Observable, throwError, timeout } from 'rxjs';
import { map, catchError } from 'rxjs/operators';
import { ConsentFacade } from '../../features/consent/data/consent.facade';
import { environment } from '../../../environments/environment';
import { BsModalService, ModalOptions } from 'ngx-bootstrap/modal';
import { MandateModalComponent } from 'src/app/features/consent/components/mandate-modal/mandate-modal.component';
import { Consent, ConsentRequest } from 'src/app/features/consent/domain/consent.model';
import { HttpClient } from '@angular/common/http';
import { PermisoDto } from 'src/app/features/consent/domain/dto/permiso.dto';

export interface MandateLoadResult {
  pdfUrl: SafeResourceUrl | null;
  mandateText: string;
  error?: string;
  blobUrl?: string;
}

export interface MandateResponse {
  content: string;
  mimeType?: string;
  url?: string;
}



export const MANDATE_ERROR_MESSAGES = {
  TIMEOUT: 'Tiempo de espera agotado al cargar el documento',
  LOAD_ERROR: 'Error al cargar el mandato',
  PDF_ERROR: 'Error al procesar el documento PDF',
  INVALID_TOKEN: 'Token de consentimiento inválido',
  EMPTY_CONTENT: 'El documento no contiene contenido',
  BASE64_ERROR: 'Error al convertir el documento base64'
} as const;

@Injectable({
  providedIn: 'root'
})
export class MandateService {
  private consentFacade = inject(ConsentFacade);
  private sanitizer = inject(DomSanitizer);
  private bsModalService = inject(BsModalService);

  private http = inject(HttpClient);
  // ASA 27-02-2026 - Carga mandato con timeout y sanitización segura
  loadMandate(token: string): Observable<MandateLoadResult> {
    if (!token || token.trim() === '') {
      return throwError(() => ({
        error: MANDATE_ERROR_MESSAGES.INVALID_TOKEN,
        pdfUrl: null,
        mandateText: MANDATE_ERROR_MESSAGES.INVALID_TOKEN
      }));
    }

    return this.consentFacade.getMandate(token).pipe(
      timeout(environment.mandateTimeout),
      map((response: MandateResponse) => {
        if (response.url) {
          const sanitizedUrl = this.sanitizer.sanitize(4, response.url) || response.url;
          const urlWithParams = sanitizedUrl.includes('?') 
            ? `${sanitizedUrl}&${environment.pdfViewerParams.replace('#', '')}`
            : `${sanitizedUrl}${environment.pdfViewerParams}`;
          const safeUrl = this.sanitizer.bypassSecurityTrustResourceUrl(urlWithParams);
          return {
            pdfUrl: safeUrl,
            mandateText: `[Documento disponible en: ${sanitizedUrl}]`
          };
        }

        if (response.content && response.content.length > 0) {
          try {
            const pdfBlob = this.base64ToBlob(response.content, response.mimeType || environment.pdfDefaultMimeType);
            const pdfBlobUrl = URL.createObjectURL(pdfBlob);
            const urlWithParams = `${pdfBlobUrl}${environment.pdfViewerParams}`;
            const safeUrl = this.sanitizer.bypassSecurityTrustResourceUrl(urlWithParams);
            return {
              pdfUrl: safeUrl,
              mandateText: '[Documento PDF incrustado]',
              blobUrl: pdfBlobUrl
            };
          } catch (error) {
            throw new Error(MANDATE_ERROR_MESSAGES.PDF_ERROR);
          }
        }

        return {
          pdfUrl: null,
          mandateText: MANDATE_ERROR_MESSAGES.EMPTY_CONTENT
        };
      }),
      catchError(error => {
        const errorMessage = error?.message || MANDATE_ERROR_MESSAGES.LOAD_ERROR;
        return throwError(() => ({
          error: errorMessage,
          pdfUrl: null,
          mandateText: errorMessage
        }));
      })
    );
  }

  // ASA 27-02-2026 - Convierte base64 a Blob usando Uint8Array.from para mejor rendimiento
  base64ToBlob(base64: string, mimeType: string): Blob {
    try {
      const base64Data = base64.startsWith('data:') 
        ? base64.split(',')[1] 
        : base64;
      
      if (!base64Data || base64Data.length === 0) {
        throw new Error(MANDATE_ERROR_MESSAGES.BASE64_ERROR);
      }
      
      const byteCharacters = atob(base64Data);
      const byteArray = Uint8Array.from(byteCharacters, c => c.charCodeAt(0));
      const blob = new Blob([byteArray], { type: mimeType });
      
      if (blob.size === 0) {
        throw new Error(MANDATE_ERROR_MESSAGES.BASE64_ERROR);
      }
      
      return blob;
    } catch (error) {
      throw new Error(MANDATE_ERROR_MESSAGES.BASE64_ERROR);
    }
  }

  // ASA 27-02-2026 - Sanitiza URL antes de descarga para prevenir XSS
  sanitizeUrlForDownload(url: SafeResourceUrl | string): string {
    if (typeof url === 'string') {
      return this.sanitizer.sanitize(4, url) || url;
    }
    const urlString = url.toString();
    return this.sanitizer.sanitize(4, urlString) || urlString;
  }

  openModalMandato (consent:PermisoDto){
     const modalConfig2:ModalOptions<MandateModalComponent> = {
                           class: 'modal-dialog-centered modal-md modal-pandora-open',
                           backdrop: true,
                           ignoreBackdropClick: true,
                           keyboard: true,
                           initialState:{
                             consent,
                           }
                         };
    return this.bsModalService.show(MandateModalComponent, modalConfig2);
  }


  getConsents(): Promise<PermisoDto[]> {

        return lastValueFrom(this.http.get<PermisoDto[]>(`${environment.FRAMEWORK}${environment.API_V1}/permisos/lista`));

    }
  
  authorizeConsent(token: string): Promise<unknown> {
      return lastValueFrom(this.http.post<unknown>(`${environment.FRAMEWORK}${environment.API_V1}/permisos/autorizar`,{token}))
    }
  
    revokeConsent(token: string): Promise<unknown> {
      return lastValueFrom(this.http.post<unknown>(`${environment.FRAMEWORK}${environment.API_V1}/permisos/revocar`,{token}))
 
    }
}
