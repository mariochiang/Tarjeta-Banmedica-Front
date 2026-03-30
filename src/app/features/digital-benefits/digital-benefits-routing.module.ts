import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { DigitalBenefitsLandingComponent } from './pages/digital-benefits-landing/digital-benefits-landing.component';

// ASA 23-03-2026
// Ruta aislada del flujo Tarjeta Digital; no modifica rutas de consentimientos.
const routes: Routes = [{ path: '', component: DigitalBenefitsLandingComponent }];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class DigitalBenefitsRoutingModule {}
