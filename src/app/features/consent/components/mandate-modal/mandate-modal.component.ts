import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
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
@Component({
  selector: "app-mandate-modal",
  standalone: false,
  templateUrl: "./mandate-modal.component.html",
  styleUrls: ["./mandate-modal.component.scss"],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MandateModalComponent implements OnInit {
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

  ngOnInit(): void {
    if (this.consentSignal()) {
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

  onAuthorize(): void {
    if (this.acceptedSignal()) {
      this.close.emit({ autoriza: true, consent: this.consentSignal()! });
      this.bsModalRef.hide();
    }
  }

  onRevoke(): void {
    this.close.emit({ autoriza: false, consent: this.consentSignal()! });
    this.bsModalRef.hide();
  }

  checkboxUpdate() {
    this.acceptedSignal.set(!this.acceptedSignal());
    this.cdr.markForCheck();
  }
}
