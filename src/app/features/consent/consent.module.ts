import { NgModule } from '@angular/core';
import { ConsentRoutingModule } from './consent-routing.module';
import { ConsentComponentsModule } from './consent-components.module';

// ASA 23-03-2026
// Solo ensambla routing de consentimientos; UI compartida se exporta desde ConsentComponentsModule.
@NgModule({
  imports: [
    ConsentComponentsModule,
    ConsentRoutingModule
  ]
})
export class ConsentModule { }
