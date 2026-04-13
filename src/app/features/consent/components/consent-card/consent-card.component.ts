import { Component, Output, EventEmitter, inject, input, signal, OnDestroy } from '@angular/core';
import { MandateService } from 'src/app/core-consent/services/mandate.service';
import { Subscription } from 'rxjs';
import { PermisoDto } from '../../domain/dto/permiso.dto';
import { ContextualSupportService } from 'src/app/core-consent/services/contextual-support.service';

@Component({
  selector: 'app-consent-card',
  standalone: false,
  templateUrl: './consent-card.component.html',
  styleUrls: ['./consent-card.component.scss']
})
export class ConsentCardComponent implements OnDestroy {
  
  private contextualSupportService = inject(ContextualSupportService)
  public customTextSignal = this.contextualSupportService.textsSignal();
  private mandateService = inject(MandateService);

   consentSignal = input.required<PermisoDto>({'alias':'consent'});

  public isSubmitingSignal = signal<boolean>(false);
  @Output() onUpdate = new EventEmitter<PermisoDto>();

  private subModalResult: Subscription | undefined;


  ngOnDestroy(): void {
    this.subModalResult?.unsubscribe();
  }
  onOpen(): void {
    const consent = this.consentSignal();
    const modalRef = this.mandateService.openModalMandato(consent);
    this.subModalResult = modalRef.content?.close.subscribe(async (res)=>{
      const update =this.consentSignal();
      if(res && res.autoriza===true){
        update.estado='AUTORIZADO';
        this.onUpdate.emit(update);
      }
      else if(res && res.autoriza===false){
        update.estado='SIN_AUTORIZACION';
        this.onUpdate.emit(update);
      }
    })
  }



}