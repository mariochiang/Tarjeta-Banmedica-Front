import { CUSTOM_ELEMENTS_SCHEMA, NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { LoadFilesRoutingModule } from './load-files-routing.module';
import { LoadFilesComponent } from './components/upload-files/load-files.component';
import { SharedModule } from '../../shared/shared.module';
import { IsapreDigitalModule } from '@banmedica-org/isapre-digital';

@NgModule({
  declarations: [LoadFilesComponent],
  imports: [
    CommonModule,
    LoadFilesRoutingModule,
    IsapreDigitalModule,
    SharedModule,
  ],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class LoadFilesModule {}
