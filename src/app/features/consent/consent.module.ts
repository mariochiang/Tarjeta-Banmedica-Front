import { NgModule } from '@angular/core';
import { ConsentRoutingModule } from './consent-routing.module';
import { ManagePermissionsComponent } from './pages/manage-permissions/manage-permissions.component';
import { ConsentCardComponent } from './components/consent-card/consent-card.component';
import { MandateModalComponent } from './components/mandate-modal/mandate-modal.component';
import { ConsentSharedModule } from './consent-shared.module';

@NgModule({
  declarations: [
    ManagePermissionsComponent,
    ConsentCardComponent,
    MandateModalComponent
  ],
  imports: [
    ConsentSharedModule,
    ConsentRoutingModule
  ]
})
export class ConsentModule { }
