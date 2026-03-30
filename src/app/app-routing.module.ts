import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';

const routes: Routes = [
  {
    path: 'validate-contact',
    loadComponent: () => import('./modules/validate-contac/components/validate-contact/validate-contac.component').then(m => m.ValidateContacComponent)
  },
  {
    path: 'carrusel',
    loadComponent: () => import('./modules/carousel/components/carousel/carousel.component').then(m => m.CarouselComponent)
  },
  {
    path: 'loadfiles',
    loadChildren: () => import('./modules/load-files/load-files.module').then(m => m.LoadFilesModule)
  },
  {
    path: 'tooltip',
    loadChildren: () => import('./modules/tooltip/tooltip.module').then(m => m.TooltipModule)
  },
  {
    path: 'paginator',
    loadChildren: () => import('./modules/paginator/paginator.module').then(m => m.PaginatorModule)
  },
  {
    path: 'calendar',
    loadComponent: () => import('./modules/calendar/components/calendar/calendar.component').then(m => m.CalendarComponent)
  },
  {
    path: 'select',
    loadChildren: () => import('./modules/select/select.module').then(m => m.SelectModule)
  },
  {
    path: 'document',
    loadChildren: () => import('./modules/document/document.module').then(m => m.DocumentModule)
  },
  {
    path: 'category-document',
    loadComponent: () => import('./modules/category-document/components/category/category-document.component').then(m => m.CategoryDocumentComponent)
  },
  {
    path: 'stepper',
    loadChildren: () => import('./modules/stepper/stepper.module').then(m => m.StepperModule)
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
