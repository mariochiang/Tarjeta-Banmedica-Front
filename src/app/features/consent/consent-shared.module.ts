import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ToastComponent } from './ui/toast/toast.component';
import { ConfirmModalComponent } from './ui/confirm-modal/confirm-modal.component';

@NgModule({
  declarations: [
    ToastComponent,
    ConfirmModalComponent
  ],
  imports: [
    CommonModule,
    FormsModule
  ],
  exports: [
    CommonModule,
    FormsModule,
    ToastComponent,
    ConfirmModalComponent
  ]
})
export class ConsentSharedModule { }
