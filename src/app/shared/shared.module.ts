import { NgModule } from '@angular/core';
import { DynamicTextComponent } from './components/dynamic-text/dynamic-text.component';
import { ReactiveFormsModule, FormsModule } from '@angular/forms';
import { CommonModule, JsonPipe } from '@angular/common';
import { IsapreDigitalModule } from '@banmedica-org/isapre-digital';
import { RouterModule } from '@angular/router';

@NgModule({
  declarations: [
  ],
  imports: [
    CommonModule,
    IsapreDigitalModule,
    ReactiveFormsModule,
    FormsModule,
    DynamicTextComponent,
    JsonPipe,
    RouterModule
  ],
  exports: [
    DynamicTextComponent,
    IsapreDigitalModule,
    ReactiveFormsModule,
    FormsModule,
    RouterModule
  ]
})
export class SharedModule { }
