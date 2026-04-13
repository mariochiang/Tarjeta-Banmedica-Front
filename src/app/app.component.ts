
import {
  Component,
  ElementRef,
  OnInit,
  signal,
  ViewChild,
} from "@angular/core";
import { SopSessionService } from "@banmedica-org/ng-son-of-pandora";
import { EmbeddedService } from "./core-consent/services/embedded.service";
import { PersistDataService } from "./core-consent/services/persist-data.service";
import { IAfiliateSession, IExcecutive } from "./core-consent/models/user.model";
import { KeyboardActionService } from "./core-consent/services/keyboard-actions/keyboard-action.service";
import { ContextualSupportService } from "./core-consent/services/contextual-support.service";


@Component({
    selector: 'app-root',
    templateUrl: './app.component.html',
    styleUrls: ['./app.component.scss'],
    standalone: false
})
export class AppComponent implements OnInit {
  title = "web-consentimiento";
  autoAtencion: boolean = false;
  isapre: string | undefined;
  public iniciado = signal(false);

  constructor(
    private keyboardActionsService: KeyboardActionService,
    private persistDataService:PersistDataService,
    private sopSessionService:SopSessionService,
    private embeddedService:EmbeddedService,
    private contextualSupportService:ContextualSupportService
  ) {}


  ngOnInit(): void {    
    this.loadUser();
    
  }
  private async loadUser(){
    const user:IAfiliateSession = await this.sopSessionService.getStorageKeyAsync('Afiliado');
    const userEjecutivo:IExcecutive | null = await this.sopSessionService.getStorageKeyAsync('Ejecutivo');
    this.persistDataService.setExecutive(userEjecutivo)
    this.persistDataService.setUser(user);
    await this.contextualSupportService.fetchText();
    await this.embeddedService.configurarEmbebido();
    await this.loadAutoatencion();

    this.iniciado.set(true);
  }

  async loadAutoatencion(): Promise<void> {
    this.autoAtencion =
      await this.embeddedService.isModuloAutoatencion();
    this.isapre = await this.keyboardActionsService.getIsapre();
  }
}
