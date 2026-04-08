import { Component, Output, EventEmitter, inject, input, signal, OnDestroy } from '@angular/core';
import { MandateService } from 'src/app/core-consent/services/mandate.service';
import { Subscription } from 'rxjs';
import { PermisoDto } from '../../domain/dto/permiso.dto';

@Component({
  selector: 'app-consent-card',
  standalone: false,
  templateUrl: './consent-card.component.html',
  styleUrls: ['./consent-card.component.scss']
})
export class ConsentCardComponent implements OnDestroy {
  
  private mandateService = inject(MandateService);

   consentSignal = input.required<PermisoDto>({'alias':'consent'});

  public isSubmitingSignal = signal<boolean>(false);
  @Output() authorize = new EventEmitter<PermisoDto>();
  @Output() revoke = new EventEmitter<PermisoDto>();
  private subModalResult: Subscription | undefined;


  ngOnDestroy(): void {
    this.subModalResult?.unsubscribe();
  }
  onAuthorize(): void {
    const consent = this.consentSignal();
    this.authorize.emit(this.consentSignal());
    const modalRef = this.mandateService.openModalMandato(consent);
    this.subModalResult = modalRef.content?.close.subscribe(async (res)=>{
      if(res && res.autoriza===true){
        try{
          const response = await this.mandateService.authorizeConsent(consent.token)
          /// incluir toast
        }
        catch(err){
          console.log(err);
          // incluir toast
        }
      }
    })
  }

  onRevoke(): void {
    const consent = this.consentSignal();
    this.authorize.emit(consent);
    const modalRef = this.mandateService.openModalMandato(consent);
    this.subModalResult = modalRef.content?.close.subscribe(async (res)=>{
      if(res && res.autoriza===true){
        try{
          const response = await this.mandateService.revokeConsent(consent.token)
          /// incluir toast
        }
        catch(err){
          console.log(err);
          // incluir toast
        }
      }
    })
  }

}