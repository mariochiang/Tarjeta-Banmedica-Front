import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { ConfirmModalComponent } from './ui/confirm-modal/confirm-modal.component';
import { ToastComponent } from './ui/toast/toast.component';

@NgModule({
  declarations: [
    ConfirmModalComponent,
    ToastComponent
  ],
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule
  ],
  exports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    ConfirmModalComponent,
    ToastComponent
  ]
})
export class SharedModule { }
