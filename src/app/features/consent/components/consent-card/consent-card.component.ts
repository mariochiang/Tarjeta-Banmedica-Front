import { Component, Input, Output, EventEmitter } from '@angular/core';
import { Consent, ConsentStatus, ConsentType } from '../../domain/consent.model';

@Component({
  selector: 'app-consent-card',
  standalone: false,
  templateUrl: './consent-card.component.html',
  styleUrls: ['./consent-card.component.scss']
})
export class ConsentCardComponent {
  @Input() consent!: Consent;
  @Input() disabled = false;
  @Input() canAuthorize = true;
  @Input() canRevoke = true;
  @Output() authorize = new EventEmitter<Consent>();
  @Output() revoke = new EventEmitter<Consent>();

  ConsentStatus = ConsentStatus;
  ConsentType = ConsentType;

  private readonly statusClassMap: Partial<Record<ConsentStatus, string>> = {
    [ConsentStatus.AUTHORIZED]: 'status-authorized',
    [ConsentStatus.NOT_AUTHORIZED]: 'status-not-authorized',
    [ConsentStatus.REVOKED]: 'status-revoked'
  } as const;

  private readonly statusTextMap: Partial<Record<ConsentStatus, string>> = {
    [ConsentStatus.AUTHORIZED]: 'Autorizado',
    [ConsentStatus.NOT_AUTHORIZED]: 'Sin autorización',
    [ConsentStatus.REVOKED]: 'Revocado'
  } as const;

  onAuthorize(): void {
    this.authorize.emit(this.consent);
  }

  onRevoke(): void {
    this.revoke.emit(this.consent);
  }

  getStatusClass(): string {
    return this.statusClassMap[this.consent.status] ?? '';
  }

  getStatusText(): string {
    return this.statusTextMap[this.consent.status] ?? '';
  }
}