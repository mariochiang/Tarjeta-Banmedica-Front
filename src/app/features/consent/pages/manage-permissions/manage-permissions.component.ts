import { Component, OnInit, DestroyRef, inject, ChangeDetectionStrategy, ChangeDetectorRef } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { finalize, timeout } from 'rxjs';
import { ConsentFacade, ConsentOperationResult } from '../../data/consent.facade';
import { Consent, ConsentRegistryStatus } from '../../domain/consent.model';
import { extractErrorMessage } from '../../../../shared/utils/error-handler.util';
import { ErrorNotificationService } from '../../../../core-consent/services/error-notification.service';
import { environment } from '../../../../../environments/environment';
import { MandateService } from 'src/app/core-consent/services/mandate.service';

export enum ListLoadingState {
  IDLE = 'IDLE',
  LOADING = 'LOADING',
  SUCCESS = 'SUCCESS',
  ERROR = 'ERROR'
}

@Component({
  selector: 'app-manage-permissions',
  standalone: false,
  templateUrl: './manage-permissions.component.html',
  styleUrls: ['./manage-permissions.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ManagePermissionsComponent implements OnInit {
  consents: Consent[] = [];
  selectedConsent: Consent | null = null;
  isModalOpen = false;
  listLoadingState: ListLoadingState = ListLoadingState.IDLE;
  errorMessage = '';
  
  private inFlightTokens = new Set<string>();

  LoadingState = ListLoadingState;

  private consentFacade = inject(ConsentFacade);
  private destroyRef = inject(DestroyRef);
  private cdr = inject(ChangeDetectorRef);
  private errorNotificationService = inject(ErrorNotificationService);
  private mandateService = inject(MandateService);

  ngOnInit(): void {
    this.loadConsents();
  }

  loadConsents(): void {
    this.setListLoadingState(ListLoadingState.LOADING);
    this.consents = [];

    this.consentFacade.getConsents()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (consents) => {
          this.consents = consents || [];
          this.setListLoadingState(ListLoadingState.SUCCESS);
        },
        error: (error) => {
          this.handleListError(error);
        }
      });
  }

  onAuthorize(consent: Consent): void {
    this.selectedConsent = consent;
    this.mandateService.openModalMandato(consent);
    this.updateState();
  }
  private openMandatoModal(){
    
  }

  onRevoke(consent: Consent): void {
    if (consent.estado_registro === ConsentRegistryStatus.AUTORIZADO) {
      this.selectedConsent = consent;
      this.isModalOpen = true;
      this.updateState();
    }
  }

  onModalRevoke(consent: Consent): void {
    if (!consent || !consent.token || consent.token.trim() === '') {
      this.errorNotificationService.showError('Token de consentimiento inválido');
      this.isModalOpen = false;
      this.selectedConsent = null;
      this.cdr.markForCheck();
      return;
    }

    const token = consent.token;

    if (this.inFlightTokens.has(token)) {
      return;
    }

    const currentIndex = this.consents.findIndex(c => c.token === token);
    if (currentIndex === -1) {
      this.errorNotificationService.showError('Consentimiento no encontrado en la lista');
      this.isModalOpen = false;
      this.selectedConsent = null;
      this.cdr.markForCheck();
      return;
    }

    const currentConsent = this.consents[currentIndex];
    const previousConsent = new Consent({ ...currentConsent });

    this.isModalOpen = false;
    this.selectedConsent = null;

    const optimisticConsent = this.consentFacade.createOptimisticRevokedConsent(currentConsent);

    this.consents = [
      ...this.consents.slice(0, currentIndex),
      optimisticConsent,
      ...this.consents.slice(currentIndex + 1)
    ];
    this.inFlightTokens.add(token);

    this.cdr.markForCheck();

    const cleanupToken = () => {
      this.inFlightTokens.delete(token);
      this.cdr.markForCheck();
    };

    const timeoutId = setTimeout(() => {
      cleanupToken();
    }, environment.cleanupTimeout);

    this.consentFacade.revokeConsent(token)
      .pipe(
        timeout(environment.apiTimeout),
        takeUntilDestroyed(this.destroyRef),
        finalize(() => {
          clearTimeout(timeoutId);
          cleanupToken();
        })
      )
      .subscribe({
        next: (result) => {
          const operationResult = result as ConsentOperationResult;
          if (operationResult.success) {
            this.errorNotificationService.showSuccess('Revocaste la autorización');
            this.cdr.markForCheck();
          } else {
            this.rollbackConsent(token, previousConsent);
            this.errorNotificationService.showErrorWithCorrelationId(
              operationResult.error || 'Error al revocar el consentimiento',
              undefined
            );
          }
        },
        error: (error) => {
          this.rollbackConsent(token, previousConsent);
          const correlationId = (error as { correlationId?: string })?.correlationId;
          this.errorNotificationService.showErrorWithCorrelationId(
            extractErrorMessage(error),
            correlationId
          );
        }
      });
  }

  onModalAuthorize(consent: Consent): void {
    if (!consent || !consent.token || consent.token.trim() === '') {
      this.errorNotificationService.showError('Token de consentimiento inválido');
      this.isModalOpen = false;
      this.selectedConsent = null;
      this.cdr.markForCheck();
      return;
    }

    const token = consent.token;
    
    if (this.inFlightTokens.has(token)) {
      return;
    }

    const currentIndex = this.consents.findIndex(c => c.token === token);
    if (currentIndex === -1) {
      this.errorNotificationService.showError('Consentimiento no encontrado en la lista');
      this.isModalOpen = false;
      this.selectedConsent = null;
      this.cdr.markForCheck();
      return;
    }
    
    const currentConsent = this.consents[currentIndex];
    const previousConsent = new Consent({ ...currentConsent });

    const optimisticConsent = this.consentFacade.createOptimisticAuthorizedConsent(currentConsent);
    
    this.consents = [
      ...this.consents.slice(0, currentIndex),
      optimisticConsent,
      ...this.consents.slice(currentIndex + 1)
    ];
    
    this.isModalOpen = false;
    this.selectedConsent = null;
    this.inFlightTokens.add(token);
    
    this.cdr.markForCheck();

    const cleanupToken = () => {
      this.inFlightTokens.delete(token);
      this.cdr.markForCheck();
    };

    const timeoutId = setTimeout(() => {
      cleanupToken();
    }, environment.cleanupTimeout);

    this.consentFacade.authorizeConsent(token)
      .pipe(
        timeout(environment.apiTimeout),
        takeUntilDestroyed(this.destroyRef),
        finalize(() => {
          clearTimeout(timeoutId);
          cleanupToken();
        })
      )
      .subscribe({
        next: (result) => {
          const operationResult = result as ConsentOperationResult;
          if (operationResult.success) {
            this.errorNotificationService.showSuccess('Autorizaste el permiso');
            this.cdr.markForCheck();
          } else {
            this.rollbackConsent(token, previousConsent);
            this.errorNotificationService.showErrorWithCorrelationId(
              operationResult.error || 'Error al autorizar el consentimiento',
              undefined
            );
          }
        },
        error: (error) => {
          this.rollbackConsent(token, previousConsent);
          const correlationId = (error as { correlationId?: string })?.correlationId;
          this.errorNotificationService.showErrorWithCorrelationId(
            extractErrorMessage(error),
            correlationId
          );
        }
      });
  }

  onModalClose(): void {
    this.isModalOpen = false;
    this.selectedConsent = null;
    this.updateState();
  }

  private updateConsentInArray(token: string, updatedConsent: Consent): void {
    const index = this.consents.findIndex(c => c.token === token);
    if (index !== -1) {
      this.consents = [
        ...this.consents.slice(0, index),
        updatedConsent,
        ...this.consents.slice(index + 1)
      ];
      this.cdr.markForCheck();
    }
  }

  private rollbackConsent(token: string, previousConsent: Consent): void {
    this.updateConsentInArray(token, previousConsent);
  }

  get isLoading(): boolean {
    return this.listLoadingState === ListLoadingState.LOADING;
  }


  isConsentInFlight(consent: Consent): boolean {
    if (!consent.token) {
      return false;
    }
    return this.inFlightTokens.has(consent.token);
  }

  canAuthorize(consent: Consent): boolean {
    return this.consentFacade.canAuthorize(consent);
  }

  canRevoke(consent: Consent): boolean {
    return this.consentFacade.canRevoke(consent);
  }

  private updateState(): void {
    this.cdr.markForCheck();
  }

  private setListLoadingState(state: ListLoadingState, errorMessage: string = ''): void {
    this.listLoadingState = state;
    this.errorMessage = errorMessage;
    this.updateState();
  }

  private handleListError(error: unknown): void {
    const errorMsg = extractErrorMessage(error);
    this.setListLoadingState(ListLoadingState.ERROR, errorMsg);
  }

  trackByToken(index: number, consent: Consent): string {
    return consent.token || index.toString();
  }
}
