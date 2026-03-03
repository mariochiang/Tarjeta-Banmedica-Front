import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import {RouterModule} from '@angular/router';
import {SharedModule} from './shared/shared.module';
import {FormsModule, ReactiveFormsModule} from '@angular/forms';
import {DynamicTextComponent} from './shared/components/dynamic-text/dynamic-text.component';
import {SecureDomPipe} from './shared/pipes/secure-dom.pipe';
import {MxdevComponent} from './shared/components/mxdev/mxdev.component';
import { IsapreDigitalModule } from '@banmedica-org/isapre-digital';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss']
})
export class AppComponent {
  title = 'proyecto-base';

  constructor() {
    // This is intentional

    // ASA 03-03-2026
  }

}
