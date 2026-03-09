import { Component, OnInit, OnDestroy, inject } from '@angular/core';
import { ErrorNotificationService, ErrorNotification } from '../../../core/services/error-notification.service';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-toast',
  standalone: false,
  template: `
    <div class="toast-container" *ngIf="notification">
      <div class="toast" [ngClass]="getToastClass()">
        <span class="toast-icon" *ngIf="notification.type === 'success'">
          <svg width="18" height="18" viewBox="0 0 18 18" fill="none" xmlns="http://www.w3.org/2000/svg">
            <circle cx="9" cy="9" r="9" fill="#4caf50"/>
            <path d="M6 9L8 11L12 7" stroke="white" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>
          </svg>
        </span>
        <span class="toast-icon-text" *ngIf="notification.type !== 'success'">{{ getIcon() }}</span>
        <span class="toast-message">{{ notification.message }}</span>
        <button type="button" class="toast-close" (click)="onClose()" aria-label="Cerrar">×</button>
      </div>
    </div>
  `,
  styles: [`
    .toast-container {
      position: fixed;
      top: 20px;
      right: 20px;
      z-index: 10000;
      animation: slideIn 0.3s ease-out;
    }

    @keyframes slideIn {
      from {
        transform: translateX(100%);
        opacity: 0;
      }
      to {
        transform: translateX(0);
        opacity: 1;
      }
    }

    .toast {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 16px 20px;
      border-radius: 8px;
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
      min-width: 300px;
      max-width: 500px;
      animation: slideIn 0.3s ease-out;
      font-size: 14px;
      font-weight: 500;
    }

    .toast--success {
      background-color: #ffffff;
      color: #2e7d32;
      border: 1px solid #e0e0e0;
    }

    .toast--error {
      background-color: #d32f2f;
      color: white;
    }

    .toast--warning {
      background-color: #ff9800;
      color: white;
    }

    .toast--info {
      background-color: #2196f3;
      color: white;
    }

    .toast-icon {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
      line-height: 0;
      
      svg {
        display: block;
        width: 18px;
        height: 18px;
      }
    }

    .toast-icon-text {
      font-size: 20px;
      font-weight: bold;
      flex-shrink: 0;
    }

    .toast-message {
      flex: 1;
      font-size: 14px;
      line-height: 1.6;
      color: inherit;
    }

    .toast-close {
      background: none;
      border: none;
      color: inherit;
      font-size: 24px;
      cursor: pointer;
      padding: 0;
      width: 24px;
      height: 24px;
      display: flex;
      align-items: center;
      justify-content: center;
      line-height: 1;
      opacity: 0.8;
      transition: opacity 0.2s;
      flex-shrink: 0;
    }

    .toast-close:hover {
      opacity: 1;
    }
  `]
})
export class ToastComponent implements OnInit, OnDestroy {
  notification: ErrorNotification | null = null;
  private subscription?: Subscription;
  private notificationService = inject(ErrorNotificationService);

  ngOnInit(): void {
    this.subscription = this.notificationService.error$.subscribe(
      notification => {
        this.notification = notification;
      }
    );
  }

  ngOnDestroy(): void {
    this.subscription?.unsubscribe();
  }

  // ASA 27-02-2026 - Retorno la clase CSS correspondiente al tipo de notificación
  getToastClass(): string {
    if (!this.notification) return '';
    return `toast--${this.notification.type}`;
  }

  // ASA 27-02-2026 - Retorno el ícono correspondiente al tipo de notificación (solo para tipos que no sean success)
  getIcon(): string {
    if (!this.notification) return '';
    switch (this.notification.type) {
      case 'error':
        return '✕';
      case 'warning':
        return '⚠';
      case 'info':
        return 'ℹ';
      default:
        return '';
    }
  }

  // ASA 27-02-2026 - Cierro la notificación manualmente
  onClose(): void {
    this.notificationService.clearError();
  }
}
