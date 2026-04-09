import { NgModule } from '@angular/core';
import { DynamicTextComponent } from './components/dynamic-text/dynamic-text.component';
import { ReactiveFormsModule, FormsModule } from '@angular/forms';
import { CommonModule, JsonPipe } from '@angular/common';
import { IsapreDigitalModule } from '@banmedica-org/isapre-digital';
import { RouterModule } from '@angular/router';
import { PdfJsViewerModule } from 'ng2-pdfjs-viewer';

@NgModule({
  declarations: [
  ],
  imports: [
    CommonModule,
    IsapreDigitalModule,
    ReactiveFormsModule,
    FormsModule,
    DynamicTextComponent,
    PdfJsViewerModule,
    JsonPipe,
    RouterModule
  ],
  exports: [
    DynamicTextComponent,
    IsapreDigitalModule,
    ReactiveFormsModule,
    PdfJsViewerModule,
    FormsModule,
    RouterModule
  ]
})
export class SharedModule { }
