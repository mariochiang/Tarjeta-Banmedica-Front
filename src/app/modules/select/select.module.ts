import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { SelectRoutingModule } from './select-routing.module';
import { SelectComponent } from './components/select/select.component';
import { SharedModule } from '../../shared/shared.module';
import { IsapreDigitalModule } from '@banmedica-org/isapre-digital';

@NgModule({
  declarations: [SelectComponent],
  imports: [
    CommonModule,
    SelectRoutingModule,
    IsapreDigitalModule,
    SharedModule
  ]
})
export class SelectModule {}
