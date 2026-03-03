import { NgModule } from '@angular/core';
import { DynamicTextComponent } from './components/dynamic-text/dynamic-text.component';
import { ReactiveFormsModule, FormsModule } from '@angular/forms';
import { SecureDomPipe } from './pipes/secure-dom.pipe';
import { MxdevComponent } from './components/mxdev/mxdev.component';
import { CommonModule, JsonPipe } from '@angular/common';
import { IsapreDigitalModule } from '@banmedica-org/isapre-digital';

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
    JsonPipe
  ],
  exports: [
    DynamicTextComponent,
    IsapreDigitalModule,
    ReactiveFormsModule,
    FormsModule,
    MxdevComponent,
  ]
})
export class SharedModule { }
