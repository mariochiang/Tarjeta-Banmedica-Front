import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  computed,
  EventEmitter,
  inject,
  OnInit,
  Output,
  signal,
  WritableSignal,
} from "@angular/core";
import { BsModalRef } from "ngx-bootstrap/modal";
import { MandateService } from "../../../../core-consent/services/mandate.service";
import { PermisoDto } from "../../domain/dto/permiso.dto";
import { ContextualSupportService } from "src/app/core-consent/services/contextual-support.service";
import { TitleCasePipe } from "@angular/common";
@Component({
  selector: "app-mandate-modal",
  standalone: false,
  templateUrl: "./mandate-modal.component.html",
  styleUrls: ["./mandate-modal.component.scss"],
  providers:[TitleCasePipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MandateModalComponent implements OnInit {
  private contextualSupportService = inject(ContextualSupportService);
  private titleCasePipe= inject(TitleCasePipe);
  public customTextSignal = this.contextualSupportService.textsSignal();

  totalPaginas: number = 0;
  finalAlcanzado: boolean = false;
  readonly consentSignal: WritableSignal<PermisoDto | undefined> =
    signal(undefined);
  @Output() close = new EventEmitter<{
    autoriza: boolean;
    consent: PermisoDto;
  }>();

  public acceptedSignal = signal(false);
  public pdfUrlSignal = signal<string | undefined>(undefined);
  private mandateService = inject(MandateService);

  private cdr = inject(ChangeDetectorRef);
  private bsModalRef = inject(BsModalRef);
  public consentSignalSet: WritableSignal<PermisoDto | undefined> =
    signal(undefined);

  public nombreConcentimientoSignal = computed(()=>{
    debugger
    const consent =this.consentSignalSet();
    if(consent){
      return this.titleCasePipe.transform(consent.nombre);
    } else{
      return '';
    }
  })

  

  documentoCargado(cantidadPaginas: Event) {
    console.log(cantidadPaginas);
    debugger
  }

  verificarFinal(paginaActual: number) {
    debugger
    if (paginaActual >= this.totalPaginas && this.totalPaginas !== 0) {
      if (!this.finalAlcanzado) {
        this.finalAlcanzado = true;
        this.ejecutarAccion();
      }
    }
  }

  ejecutarAccion() {
    console.log("¡Has llegado al final del PDF!");
  }
  ngOnInit(): void {
    if (this.consentSignal()) {
      this.consentSignalSet.set({ ...this.consentSignal()! });
      this.loadMandate();
    } else {
      throw new Error(
        "error implementacion , debe pasar consent al componente",
      );
    }
  }

  private async loadMandate(): Promise<void> {
    try {
      const concent = this.consentSignal()!; // debe existir ya que biene de injeccion por ngx-modal
      const res = await this.mandateService.loadMandate(concent.token);
      const url = URL.createObjectURL(res);
      this.pdfUrlSignal.set(url);
    } catch (err) {
      console.log(err);
    }
  }

  onClose(): void {
    this.close.emit();
    this.bsModalRef.hide();
  }

  onSubmit(): void {
    const consent = { ...this.consentSignal()! };

    if (consent.estado === "SIN_AUTORIZACION") {
      try {
        this.mandateService.authorizeConsent(consent.token);
      } catch (err) {}

      this.close.emit({ autoriza: true, consent });
    } else {
      try {
        this.mandateService.revokeConsent(consent.token);
      } catch (err) {}
      this.close.emit({ autoriza: false, consent });
    }

    this.bsModalRef.hide();
  }

  checkboxUpdate() {
    this.acceptedSignal.set(!this.acceptedSignal());
    this.cdr.markForCheck();
  }
}
