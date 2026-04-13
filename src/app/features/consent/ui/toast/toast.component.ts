import { Component, OnInit, OnDestroy, inject } from '@angular/core';
import { ErrorNotificationService, ErrorNotification } from '../../../../core-consent/services/error-notification.service';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-toast',
  standalone: false,
  template: `
    @if (notification) {
      <div class="toast-container">
        <div class="toast" [ngClass]="getToastClass()">
          @if (notification.type === 'success') {
            <span class="toast-icon">
              <svg width="18" height="18" viewBox="0 0 18 18" fill="none" xmlns="http://www.w3.org/2000/svg">
                <circle cx="9" cy="9" r="9" fill="#4caf50"/>
                <path d="M6 9L8 11L12 7" stroke="white" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>
              </svg>
            </span>
          }
          @if (notification.type !== 'success') {
            <span class="toast-icon-text">{{ getIcon() }}</span>
          }
          <span class="toast-message">{{ notification.message }}</span>
          <button type="button" class="toast-close" (click)="onClose()" aria-label="Cerrar">×</button>
        </div>
      </div>
    }
    `,
  styles: [`
    .toast-container { position: fixed; top: 20px; right: 20px; z-index: 10000; animation: slideIn 0.3s ease-out; }
    @keyframes slideIn { from { transform: translateX(100%); opacity: 0; } to { transform: translateX(0); opacity: 1; } }
    .toast { display: flex; align-items: center; gap: 12px; padding: 16px 20px; border-radius: 8px; box-shadow: 0 4px 12px rgba(0,0,0,0.15); min-width: 300px; max-width: 500px; font-size: 14px; font-weight: 500; }
    .toast--success { background-color: #fff; color: #2e7d32; border: 1px solid #e0e0e0; }
    .toast--error { background-color: #d32f2f; color: white; }
    .toast--warning { background-color: #ff9800; color: white; }
    .toast--info { background-color: #2196f3; color: white; }
    .toast-icon { display: inline-flex; flex-shrink: 0; } .toast-icon svg { width: 18px; height: 18px; }
    .toast-icon-text { font-size: 20px; font-weight: bold; flex-shrink: 0; }
    .toast-message { flex: 1; font-size: 14px; line-height: 1.6; color: inherit; }
    .toast-close { background: none; border: none; color: inherit; font-size: 24px; cursor: pointer; padding: 0; width: 24px; height: 24px; opacity: 0.8; }
    .toast-close:hover { opacity: 1; }
  `]
})
export class ToastComponent implements OnInit, OnDestroy {
  notification: ErrorNotification | null = null;
  private subscription?: Subscription;
  private notificationService = inject(ErrorNotificationService);

  ngOnInit(): void {
    this.subscription = this.notificationService.error$.subscribe(n => this.notification = n);
  }
  ngOnDestroy(): void { this.subscription?.unsubscribe(); }
  getToastClass(): string { return this.notification ? `toast--${this.notification.type}` : ''; }
  getIcon(): string {
    if (!this.notification) return '';
    switch (this.notification.type) { case 'error': return '✕'; case 'warning': return '⚠'; case 'info': return 'ℹ'; default: return ''; }
  }
  onClose(): void { this.notificationService.clearError(); }
}
