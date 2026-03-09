import { Injectable, inject } from '@angular/core';
import { Observable, map } from 'rxjs';
import { ConsentService } from './consent.service';
import { Consent, ConsentRequest, ConsentResponse, ConsentStatus, ConsentRegistryStatus, ConsentCatalogStatus } from '../domain/consent.model';

export interface ConsentOperationResult {
  success: boolean;
  consent?: Consent;
  error?: string;
}

@Injectable({
  providedIn: 'root'
})
export class ConsentFacade {
  private consentService = inject(ConsentService);

  getConsents(): Observable<Consent[]> {
    return this.consentService.getConsents();
  }

  authorizeConsent(token: string, rutBeneficiario?: string): Observable<ConsentOperationResult> {
    return this.consentService.authorizeConsent({
      token,
      rutBeneficiario,
      accepted: true
    }).pipe(
      map((response: ConsentResponse) => ({
        success: response.success,
        consent: response.data,
        error: response.error
      }))
    );
  }

  revokeConsent(token: string): Observable<ConsentOperationResult> {
    return this.consentService.revokeConsent(token).pipe(
      map((response: ConsentResponse) => ({
        success: response.success,
        consent: response.data,
        error: response.error
      }))
    );
  }

  getMandate(token: string): Observable<{ content: string; mimeType?: string; url?: string }> {
    return this.consentService.getMandate(token);
  }

  canAuthorize(consent: Consent): boolean {
    const estadoRegistro = consent.estado_registro;
    const puedeAutorizar = !estadoRegistro || 
                           estadoRegistro === ConsentRegistryStatus.NO_AUTORIZADO ||
                           estadoRegistro === ConsentRegistryStatus.REVOCADO;
    
    const catalogoActivo = !consent.estado_cons || 
                          consent.estado_cons === ConsentCatalogStatus.ACTIVO;
    
    return puedeAutorizar && catalogoActivo;
  }

  canRevoke(consent: Consent): boolean {
    return consent.estado_registro === ConsentRegistryStatus.AUTORIZADO;
  }

  createOptimisticAuthorizedConsent(consent: Consent): Consent {
    return new Consent({
      ...consent,
      estado_registro: ConsentRegistryStatus.AUTORIZADO,
      status: ConsentStatus.AUTHORIZED,
      authorizedAt: new Date(),
      updatedAt: new Date()
    });
  }

  createOptimisticRevokedConsent(consent: Consent): Consent {
    return new Consent({
      ...consent,
      estado_registro: ConsentRegistryStatus.REVOCADO,
      status: ConsentStatus.REVOKED,
      revokedAt: new Date(),
      authorizedAt: undefined,
      updatedAt: new Date()
    });
  }
}
