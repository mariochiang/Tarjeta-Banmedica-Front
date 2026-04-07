import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';

const routes: Routes = [
  {
    path: 'consentimiento',
    redirectTo: 'consentimientos',
    pathMatch: 'full'
  },
  {
    path: 'consentimientos',
    loadChildren: () => import('./features/consent/consent.module').then(m => m.ConsentModule)
  },
  {
    path: 'beneficios-tarjeta-digital',
    loadChildren: () => import('./features/digital-benefits/digital-benefits.module').then(m => m.DigitalBenefitsModule)
  }
];

@NgModule({
  imports: [ RouterModule.forRoot(routes, {}) ],
  exports: [ RouterModule ]
})
export class AppRoutingModule {
}
