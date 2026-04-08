import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DigitalBenefitsRoutingModule } from './digital-benefits-routing.module';
import { DigitalBenefitsLandingComponent } from './pages/digital-benefits-landing/digital-benefits-landing.component';
import { CategoryCardComponent } from './components/category-card/category-card.component';
import { ConsentComponentsModule } from '../consent/consent-components.module';
import { ConsentSharedModule } from '../consent/consent-shared.module';
import { FrequentQuestionsComponent } from './components/frequent-questions.component';

@NgModule({
  declarations: [
    DigitalBenefitsLandingComponent,
    CategoryCardComponent
  ],
  imports: [
    CommonModule,
    ConsentSharedModule,
    ConsentComponentsModule,
    DigitalBenefitsRoutingModule,
    FrequentQuestionsComponent
  ]
})
export class DigitalBenefitsModule {}