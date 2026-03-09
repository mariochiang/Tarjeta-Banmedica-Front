import { NgModule } from '@angular/core';
import { DynamicTextComponent } from './components/dynamic-text/dynamic-text.component';
import { ReactiveFormsModule, FormsModule } from '@angular/forms';
import { SecureDomPipe } from './pipes/secure-dom.pipe';
import { MxdevComponent } from './components/mxdev/mxdev.component';
import { CommonModule, JsonPipe } from '@angular/common';
import { IsapreDigitalModule } from '@banmedica-org/isapre-digital';
import { RouterModule } from '@angular/router';

@NgModule({
  declarations: [
    SecureDomPipe
  ],
  imports: [
    CommonModule,
    IsapreDigitalModule,
    ReactiveFormsModule,
    FormsModule,
    DynamicTextComponent,
    MxdevComponent,
    JsonPipe,
    RouterModule
  ],
  exports: [
    DynamicTextComponent,
    IsapreDigitalModule,
    ReactiveFormsModule,
    FormsModule,
    MxdevComponent,
    RouterModule
  ]
})
export class SharedModule { }
