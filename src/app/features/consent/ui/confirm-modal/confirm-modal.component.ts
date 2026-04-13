import { Component, Input, Output, EventEmitter } from '@angular/core';

@Component({
  selector: 'app-confirm-modal',
  standalone: false,
  template: `
    @if (isOpen) {
      <div class="modal-overlay" (click)="onBackdropClick($event)">
        <div class="modal-container" (click)="$event.stopPropagation()">
          <div class="modal-header">
            <h3 class="modal-title">{{ title }}</h3>
            <button type="button" class="modal-close" (click)="onCancel()">×</button>
          </div>
          <div class="modal-body">
            <p>{{ message }}</p>
            @if (showViewMandateLink) {
              <a
                class="view-mandate-link"
                (click)="onViewMandate()"
                href="javascript:void(0)">
                Ver mandato autorizado
              </a>
            }
          </div>
          <div class="modal-footer">
            <button type="button" class="btn btn--cancel" (click)="onCancel()">
              {{ cancelText }}
            </button>
            <button type="button" class="btn btn--confirm" (click)="onConfirm()">
              {{ confirmText }}
            </button>
          </div>
        </div>
      </div>
    }
    `,
  styles: [`
    .modal-overlay {
      position: fixed;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      background: rgba(0, 0, 0, 0.5);
      display: flex;
      align-items: center;
      justify-content: center;
      z-index: 1000;
    }

    .modal-container {
      background: white;
      border-radius: 8px;
      max-width: 500px;
      width: 90%;
      box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
    }

    .modal-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 20px 24px;
      border-bottom: 1px solid #e0e0e0;
    }

    .modal-title {
      margin: 0;
      font-size: 20px;
      font-weight: 600;
      color: #333;
    }

    .modal-close {
      background: none;
      border: none;
      font-size: 28px;
      color: #666;
      cursor: pointer;
      padding: 0;
      width: 32px;
      height: 32px;
      display: flex;
      align-items: center;
      justify-content: center;
      line-height: 1;
    }

    .modal-close:hover {
      color: #333;
    }

    .modal-body {
      padding: 24px;
    }

    .modal-body p {
      margin: 0;
      color: #666;
      line-height: 1.6;
    }

    .view-mandate-link {
      display: inline-block;
      margin-top: 16px;
      color: #d32f2f;
      text-decoration: underline;
      cursor: pointer;
      font-size: 14px;
      transition: color 0.2s ease;
    }

    .view-mandate-link:hover {
      color: #b71c1c;
    }

    .modal-footer {
      display: flex;
      justify-content: flex-end;
      gap: 12px;
      padding: 20px 24px;
      border-top: 1px solid #e0e0e0;
    }

    .btn {
      padding: 10px 24px;
      border: none;
      border-radius: 9999px;
      font-size: 14px;
      font-weight: 600;
      cursor: pointer;
      transition: all 0.2s ease;
    }

    .btn--cancel {
      background: #f5f5f5;
      color: #333;
    }

    .btn--cancel:hover {
      background: #e0e0e0;
    }

    .btn--confirm {
      background: #d32f2f;
      color: white;
    }

    .btn--confirm:hover {
      background: #b71c1c;
    }
  `]
})
export class ConfirmModalComponent {
  @Input() isOpen = false;
  @Input() title = 'Confirmar';
  @Input() message = '¿Está seguro?';
  @Input() confirmText = 'Confirmar';
  @Input() cancelText = 'Cancelar';
  @Input() showViewMandateLink = false;
  @Output() confirm = new EventEmitter<void>();
  @Output() cancel = new EventEmitter<void>();
  @Output() viewMandate = new EventEmitter<void>();

  onConfirm(): void {
    this.confirm.emit();
  }

  onCancel(): void {
    this.cancel.emit();
  }

  onBackdropClick(event: Event): void {
    if (event.target === event.currentTarget) {
      this.onCancel();
    }
  }

  onViewMandate(): void {
    this.viewMandate.emit();
  }
}
