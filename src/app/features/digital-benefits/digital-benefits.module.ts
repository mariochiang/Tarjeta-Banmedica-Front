import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DigitalBenefitsRoutingModule } from './digital-benefits-routing.module';
import { DigitalBenefitsLandingComponent } from './pages/digital-benefits-landing/digital-benefits-landing.component';
import { ConsentComponentsModule } from '../consent/consent-components.module';
import { ConsentSharedModule } from '../consent/consent-shared.module';

// ASA 23-03-2026
// Feature lazy: landing + modal mandato exportado desde ConsentComponentsModule + toast.
@NgModule({
  declarations: [DigitalBenefitsLandingComponent],
  imports: [CommonModule, ConsentSharedModule, ConsentComponentsModule, DigitalBenefitsRoutingModule]
})
export class DigitalBenefitsModule {}
