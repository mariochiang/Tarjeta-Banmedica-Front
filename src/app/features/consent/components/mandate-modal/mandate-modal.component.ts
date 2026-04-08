import { Component, Input, Output, model,EventEmitter, OnChanges, SimpleChanges, OnDestroy, inject, ChangeDetectorRef, ChangeDetectionStrategy, ElementRef, ViewChild, AfterViewInit, OnInit, signal } from '@angular/core';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { Consent, ConsentRegistryStatus, ConsentCatalogStatus } from '../../domain/consent.model';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { DestroyRef } from '@angular/core';
import { timer, fromEvent, Subscription } from 'rxjs';
import { MandateService, MANDATE_ERROR_MESSAGES } from '../../../../core-consent/services/mandate.service';
import { logger } from '../../../../core-consent/utils/logger.util';
import { FormControl } from '@angular/forms';

@Component({
  selector: 'app-mandate-modal',
  standalone: false,
  templateUrl: './mandate-modal.component.html',
  styleUrls: ['./mandate-modal.component.scss'],
})
export class MandateModalComponent implements  OnInit, OnDestroy {
  @Input() consent!: Consent;
  @Input() isLoading = false;
  @Output() close = new EventEmitter<void>();
  @Output() authorize = new EventEmitter<Consent>();
  @Output() revoke = new EventEmitter<Consent>();
  @ViewChild('modalContainer', { static: false }) modalContainer?: ElementRef<HTMLElement>;
  formcontrol= new FormControl(false);
  acceptedSignal = signal(false);
  pdfUrl: SafeResourceUrl | null = null;
  isLoadingMandate  =false;
  mandateText = '';
  private pdfBlobUrl: string | null = null;
  private previousFocusElement: HTMLElement | null = null;
  private escapeKeySubscription?: Subscription;
  private mandateService = inject(MandateService);
  private destroyRef = inject(DestroyRef);
  private sanitizer = inject(DomSanitizer);
  private cdr = inject(ChangeDetectorRef);



  ngOnInit(): void {
    this.previousFocusElement = document.activeElement as HTMLElement;
        this.isLoadingMandate = true;
        this.setupEscapeKeyHandler();
        if (this.consent.token) {
          this.loadMandate();
        } else {
          this.isLoadingMandate = false;
          this.cdr.markForCheck();
        }
        timer(0)
          .pipe(takeUntilDestroyed(this.destroyRef))
          .subscribe(() => this.focusModal())
  }
  private setupEscapeKeyHandler(): void {
    this.removeEscapeKeyHandler();
    this.escapeKeySubscription = fromEvent<KeyboardEvent>(document, 'keydown')
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(event => {
        if (event.key === 'Escape') {
          this.onClose();
        }
      });
  }

  private removeEscapeKeyHandler(): void {
    if (this.escapeKeySubscription) {
      this.escapeKeySubscription.unsubscribe();
      this.escapeKeySubscription = undefined;
    }
  }

  private focusModal(): void {
    if (this.modalContainer?.nativeElement) {
      const focusableElement = this.modalContainer.nativeElement.querySelector<HTMLElement>(
        'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
      );
      focusableElement?.focus();
    }
  }

  private restoreFocus(): void {
    if (this.previousFocusElement) {
      this.previousFocusElement.focus();
      this.previousFocusElement = null;
    }
  }

  private loadMandate(): void {
    if (!this.consent.token) {
      this.isLoadingMandate = false;
      this.mandateText = MANDATE_ERROR_MESSAGES.INVALID_TOKEN;
      this.cdr.markForCheck();
      return;
    }

    this.mandateService.loadMandate(this.consent.token)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (result) => {
          this.pdfUrl = result.pdfUrl;
          this.mandateText = result.pdfUrl ? '' : result.mandateText;
          if (result.blobUrl) {
            this.pdfBlobUrl = result.blobUrl;
          }
          this.isLoadingMandate = false;
          this.cdr.markForCheck();
        },
        error: (error) => {
          const errorMessage = error?.error || error?.mandateText || MANDATE_ERROR_MESSAGES.LOAD_ERROR;
          this.isLoadingMandate = false;
          this.mandateText = errorMessage;
          this.pdfUrl = null;
          this.cdr.markForCheck();
        }
      });
  }

  onClose(): void {
    this.close.emit();
    this.acceptedSignal.set(false);
    this.restoreFocus();
  }

  onAuthorize(): void {
    if (this.acceptedSignal()) {
      this.authorize.emit(this.consent);
    }
  }

  onRevoke(): void {
    this.revoke.emit(this.consent);
  }

  canShowRevokeButton(): boolean {
    if (!this.consent) {
      return false;
    }
    
    const isAuthorized = this.consent.estado_registro === ConsentRegistryStatus.AUTORIZADO;
    
    if (!isAuthorized) {
      return false;
    }
    
    const estadoCons = this.consent.estado_cons;
    const isVigente = !estadoCons || 
                      estadoCons === ConsentCatalogStatus.ACTIVO ||
                      (estadoCons === ConsentCatalogStatus.DESACTIVO && isAuthorized);
    
    return isAuthorized && isVigente;
  }

  onBackdropClick(event: Event): void {
    if (event.target === event.currentTarget) {
      this.onClose();
    }
  }


  ngOnDestroy(): void {
    this.removeEscapeKeyHandler();
    this.cleanupBlobUrl();
  }

  checkboxUpdate(){
    this.acceptedSignal.set(!this.acceptedSignal())
    this.cdr.markForCheck();

  }
  private cleanupBlobUrl(): void {
    if (this.pdfBlobUrl) {
      URL.revokeObjectURL(this.pdfBlobUrl);
      this.pdfBlobUrl = null;
    }
  }


}
