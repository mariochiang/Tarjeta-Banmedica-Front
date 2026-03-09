import { Component, Input, Output, EventEmitter, OnChanges, SimpleChanges, OnDestroy, inject, ChangeDetectorRef, ChangeDetectionStrategy, ElementRef, ViewChild, AfterViewInit } from '@angular/core';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { Consent, ConsentRegistryStatus, ConsentCatalogStatus } from '../../domain/consent.model';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { DestroyRef } from '@angular/core';
import { timer, fromEvent, Subscription } from 'rxjs';
import { MandateService, MANDATE_ERROR_MESSAGES } from '../../services/mandate.service';
import { logger } from '../../../../core-consent/utils/logger.util';

@Component({
  selector: 'app-mandate-modal',
  standalone: false,
  templateUrl: './mandate-modal.component.html',
  styleUrls: ['./mandate-modal.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class MandateModalComponent implements OnChanges, OnDestroy, AfterViewInit {
  @Input() consent!: Consent;
  @Input() isOpen = false;
  @Input() isLoading = false;
  @Output() close = new EventEmitter<void>();
  @Output() authorize = new EventEmitter<Consent>();
  @Output() revoke = new EventEmitter<Consent>();
  @ViewChild('modalContainer', { static: false }) modalContainer?: ElementRef<HTMLElement>;

  accepted = false;
  pdfUrl: SafeResourceUrl | null = null;
  isLoadingMandate = false;
  mandateText = '';
  private pdfBlobUrl: string | null = null;
  private previousFocusElement: HTMLElement | null = null;
  private escapeKeySubscription?: Subscription;
  private mandateService = inject(MandateService);
  private destroyRef = inject(DestroyRef);
  private sanitizer = inject(DomSanitizer);
  private cdr = inject(ChangeDetectorRef);

  ngAfterViewInit(): void {
    if (this.isOpen && this.modalContainer) {
      this.focusModal();
    }
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['isOpen']) {
      if (this.isOpen && this.consent) {
        this.previousFocusElement = document.activeElement as HTMLElement;
        this.accepted = false;
        this.pdfUrl = null;
        this.isLoadingMandate = true;
        this.mandateText = '';
        this.setupEscapeKeyHandler();
        if (this.consent.token) {
          this.loadMandate();
        } else {
          this.isLoadingMandate = false;
          this.cdr.markForCheck();
        }
        timer(0)
          .pipe(takeUntilDestroyed(this.destroyRef))
          .subscribe(() => this.focusModal());
      } else if (!this.isOpen) {
        this.restoreFocus();
        this.cleanupBlobUrl();
        this.removeEscapeKeyHandler();
      }
    }
  }

  private setupEscapeKeyHandler(): void {
    this.removeEscapeKeyHandler();
    this.escapeKeySubscription = fromEvent<KeyboardEvent>(document, 'keydown')
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(event => {
        if (event.key === 'Escape' && this.isOpen) {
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
    this.accepted = false;
    this.restoreFocus();
  }

  onAuthorize(): void {
    if (this.accepted) {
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

  onPrint(): void {
    if (this.pdfUrl) {
      const sanitizedUrl = this.mandateService.sanitizeUrlForDownload(this.pdfUrl);
      const printWindow = window.open(sanitizedUrl, '_blank', 'noopener,noreferrer');
      if (printWindow) {
        printWindow.onload = () => {
          timer(500)
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe(() => {
              printWindow.print();
            });
        };
      }
    } else {
      const printContent = this.getPrintContent();
      const printWindow = window.open('', '_blank', 'noopener,noreferrer');
      if (printWindow) {
        printWindow.document.write(printContent);
        printWindow.document.close();
        printWindow.focus();
        timer(250)
          .pipe(takeUntilDestroyed(this.destroyRef))
          .subscribe(() => {
            printWindow.print();
            printWindow.close();
          });
      }
    }
  }

  ngOnDestroy(): void {
    this.removeEscapeKeyHandler();
    this.cleanupBlobUrl();
  }

  private cleanupBlobUrl(): void {
    if (this.pdfBlobUrl) {
      URL.revokeObjectURL(this.pdfBlobUrl);
      this.pdfBlobUrl = null;
    }
  }

  onDownload(): void {
    if (this.pdfUrl) {
      const sanitizedUrl = this.mandateService.sanitizeUrlForDownload(this.pdfUrl);
      const link = document.createElement('a');
      link.href = sanitizedUrl;
      link.download = `Mandato_${this.consent.title.replace(/\s+/g, '_')}.pdf`;
      link.setAttribute('aria-label', `Descargar mandato de ${this.consent.title}`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } else {
      const content = this.getPrintContent();
      const blob = new Blob([content], { type: 'text/html;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `Autorizacion_${this.consent.title.replace(/\s+/g, '_')}.html`;
      link.setAttribute('aria-label', `Descargar autorización de ${this.consent.title}`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    }
  }

  private getPrintContent(): string {
    try {
      const escapeHtml = (text: string): string => {
        try {
          if (!text || typeof text !== 'string') {
            return '';
          }
          const div = document.createElement('div');
          div.textContent = text;
          return div.innerHTML;
        } catch {
          return '';
        }
      };

      const safeTitle = escapeHtml(this.consent?.title || 'Consentimiento');
      const safeMandateText = this.mandateText ? escapeHtml(this.mandateText) : '';

    return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <title>Autorización de ${safeTitle}</title>
  <style>
    body {
      font-family: Arial, sans-serif;
      padding: 40px;
      line-height: 1.6;
      color: #424242;
    }
    h1 {
      color: #424242;
      border-bottom: 2px solid #d32f2f;
      padding-bottom: 10px;
    }
    h2 {
      color: #666666;
      margin-top: 30px;
    }
    .content {
      margin-top: 20px;
      white-space: pre-wrap;
    }
    .footer {
      margin-top: 40px;
      padding-top: 20px;
      border-top: 1px solid #e0e0e0;
      font-size: 12px;
      color: #666666;
    }
  </style>
</head>
<body>
  <h1>Autorización de ${safeTitle}</h1>
  <h2>${safeTitle}</h2>
  <div class="content">${safeMandateText}</div>
  <div class="footer">
    <p>Documento generado el ${new Date().toLocaleString('es-CL')}</p>
    <p>Isapre Banmédica</p>
  </div>
</body>
</html>
    `;
    } catch (error) {
      logger.error('Error generando contenido para imprimir', { error });
      return '<html><body><p>Error al generar contenido</p></body></html>';
    }
  }
}
