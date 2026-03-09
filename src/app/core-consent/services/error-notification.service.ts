import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';

export interface ErrorNotification {
  message: string;
  type: 'error' | 'warning' | 'info' | 'success';
  timestamp: Date;
}

@Injectable({
  providedIn: 'root'
})
export class ErrorNotificationService {
  private readonly errorSubject = new BehaviorSubject<ErrorNotification | null>(null);
  public readonly error$: Observable<ErrorNotification | null> = this.errorSubject.asObservable();
  private lastNotificationTime = 0;
  private readonly DEBOUNCE_TIME = 1000;

  // ASA 24-02-2026 - Muestro un error con debounce para evitar múltiples notificaciones simultáneas
  showError(message: string): void {
    const now = Date.now();
    
    if (now - this.lastNotificationTime < this.DEBOUNCE_TIME) {
      return;
    }

    this.lastNotificationTime = now;
    
    this.errorSubject.next({
      message,
      type: 'error',
      timestamp: new Date()
    });

    setTimeout(() => {
      this.clearError();
    }, 5000);
  }

  showWarning(message: string): void {
    const now = Date.now();
    
    if (now - this.lastNotificationTime < this.DEBOUNCE_TIME) {
      return;
    }

    this.lastNotificationTime = now;
    
    this.errorSubject.next({
      message,
      type: 'warning',
      timestamp: new Date()
    });
  }

  showInfo(message: string): void {
    this.errorSubject.next({
      message,
      type: 'info',
      timestamp: new Date()
    });
  }

  // ASA 27-02-2026 - Muestro una notificación de éxito con debounce
  showSuccess(message: string): void {
    const now = Date.now();
    
    if (now - this.lastNotificationTime < this.DEBOUNCE_TIME) {
      return;
    }

    this.lastNotificationTime = now;
    
    this.errorSubject.next({
      message,
      type: 'success',
      timestamp: new Date()
    });

    setTimeout(() => {
      this.clearError();
    }, 5000);
  }

  clearError(): void {
    this.errorSubject.next(null);
  }

  showErrorWithCorrelationId(message: string, correlationId?: string): void {
    let formattedMessage = message;
    if (correlationId) {
      formattedMessage = `No pudimos completar la acción. Código: ${correlationId}`;
    }
    this.showError(formattedMessage);
  }
}
