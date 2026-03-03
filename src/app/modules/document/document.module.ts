import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { DocumentRoutingModule } from './document-routing.module';
import { DocumentComponent } from './components/document/document.component';
import { SharedModule } from '../../shared/shared.module';
import { IsapreDigitalModule } from '@banmedica-org/isapre-digital';


@NgModule({
  declarations: [],
  imports: [
    CommonModule,
    DocumentRoutingModule,
    IsapreDigitalModule,
    SharedModule
  ]
})
export class DocumentModule { }
