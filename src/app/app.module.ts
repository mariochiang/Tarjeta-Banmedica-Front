import { BrowserModule } from '@angular/platform-browser';
import { LOCALE_ID, NgModule, inject, provideAppInitializer } from '@angular/core';
import { AppRoutingModule } from './app-routing.module';
import { CommonModule, registerLocaleData } from '@angular/common';
import localeCl from '@angular/common/locales/es-CL';
import { AppComponent } from './app.component';
import {
  NgSonOfPandoraModule,
  SopAppInitService,
} from '@banmedica-org/ng-son-of-pandora';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { ModalModule } from 'ngx-bootstrap/modal';
import {
  HTTP_INTERCEPTORS,
  provideHttpClient,
  withInterceptorsFromDi,
} from '@angular/common/http';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { SharedModule } from './shared/shared.module';
import { NgSelectModule } from '@ng-select/ng-select';
import { RouterModule } from '@angular/router';
import { IsapreDigitalModule } from '@banmedica-org/isapre-digital';
import { EmbeddedService } from './core-consent/services/embedded.service';
import { InterceptorService } from './core-consent/services/interceptor.service';

registerLocaleData(localeCl);

export function initializeApp(sopAppInitService: SopAppInitService,embeddedService:EmbeddedService) {
  return async (): Promise<any> => {
    const queryParams = new URLSearchParams(window.location.search);
        const paramValue = queryParams.get('movile'); 
        if(paramValue ==='true'){
          await embeddedService.setApp()
        }
    return sopAppInitService.Init();
  };
}

@NgModule({
  declarations: [ AppComponent ],
  bootstrap: [ AppComponent ],
  imports: [BrowserModule,
        AppRoutingModule,
        RouterModule,
        
        NgSonOfPandoraModule,
        IsapreDigitalModule,
        BrowserAnimationsModule,
        ModalModule.forRoot(),
        NgSelectModule,
        CommonModule,
        FormsModule,
        ReactiveFormsModule,
        SharedModule
  ],
  providers: [
        SopAppInitService,
        {
            provide: HTTP_INTERCEPTORS,
            useClass: InterceptorService,
            multi: true
        },
        {
            provide: LOCALE_ID,
            useValue: 'es-CL'
        },
     provideAppInitializer(() => {
        const initializerFn = (initializeApp)(inject(SopAppInitService));
        return initializerFn();
      }),
        provideHttpClient(withInterceptorsFromDi())
    ]
})
export class AppModule {
}
