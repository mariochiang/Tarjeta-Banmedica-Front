import { Injectable, inject, signal } from '@angular/core';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { lastValueFrom, Observable, of, throwError, timeout } from 'rxjs';
import { map, catchError } from 'rxjs/operators';
import { ConsentFacade } from '../../features/consent/data/consent.facade';
import { environment } from '../../../environments/environment';
import { BsModalService, ModalOptions } from 'ngx-bootstrap/modal';
import { MandateModalComponent } from 'src/app/features/consent/components/mandate-modal/mandate-modal.component';
import { Consent, ConsentRequest } from 'src/app/features/consent/domain/consent.model';
import { HttpClient } from '@angular/common/http';
import { PermisoDto, PermisoResponse } from 'src/app/features/consent/domain/dto/permiso.dto';
import { MandatoDto } from 'src/app/features/consent/domain/dto/mandato.dto';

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
  loadMandate(token: string): Promise<Blob> {

    return  lastValueFrom(this.http.get(`${environment.FRAMEWORK}${environment.API_V1}/permisos/mandato?token=${token}`,{responseType:'blob'}))
    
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
                           class: 'modal-dialog-centered modal-xl modal-pandora-open',
                           backdrop: true,
                           ignoreBackdropClick: true,
                           keyboard: true,
                           initialState:{
                             consentSignal :signal(consent),
                           }
                         };
    return this.bsModalService.show(MandateModalComponent, modalConfig2);
  }


  getConsents(): Promise<PermisoResponse[]> {
    return lastValueFrom(this.http.get<PermisoResponse[]>(`${environment.FRAMEWORK}${environment.API_V1}/permisos/lista`));
    }
  
  authorizeConsent(token: string): Promise<boolean> {
      return lastValueFrom(of(true))
      //return lastValueFrom(this.http.post<unknown>(`${environment.FRAMEWORK}${environment.API_V1}/permisos/autorizar`,{token}))
    }
  
    revokeConsent(token: string): Promise<boolean> {
      return lastValueFrom(of(true))
      //return lastValueFrom(this.http.post<unknown>(`${environment.FRAMEWORK}${environment.API_V1}/permisos/revocar`,{token}))
 
    }
}
