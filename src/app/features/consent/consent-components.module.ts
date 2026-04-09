import { NgModule } from '@angular/core';
import { ConsentSharedModule } from './consent-shared.module';
import { ManagePermissionsComponent } from './pages/manage-permissions/manage-permissions.component';
import { ConsentCardComponent } from './components/consent-card/consent-card.component';
import { MandateModalComponent } from './components/mandate-modal/mandate-modal.component';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { SharedModule } from 'src/app/shared/shared.module';

// ASA 23-03-2026
// Agrupa componentes de consentimiento exportables; ConsentModule solo suma el routing de administrar permisos.
@NgModule({
  declarations: [ManagePermissionsComponent, ConsentCardComponent, MandateModalComponent],
  imports: [ConsentSharedModule,ReactiveFormsModule,FormsModule,SharedModule],
  exports: [ManagePermissionsComponent, ConsentCardComponent, MandateModalComponent]
})
export class ConsentComponentsModule {}
