import { Component, OnInit, inject, ChangeDetectionStrategy, signal } from '@angular/core';
import { MandateService } from 'src/app/core-consent/services/mandate.service';
import { PermisoDto } from '../../domain/dto/permiso.dto';
import { ContextualSupportService } from 'src/app/core-consent/services/contextual-support.service';
import { BsModalRef } from 'ngx-bootstrap/modal';



@Component({
  selector: 'app-manage-permissions',
  standalone: false,
  templateUrl: './manage-permissions.component.html',
  styleUrls: ['./manage-permissions.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ManagePermissionsComponent implements OnInit {
  consentsSignal = signal<PermisoDto[]>([]);
  isLoadingSignal = signal<boolean>(true);
  isErrorSignal = signal<boolean>(false);
  private contextualSupportService = inject(ContextualSupportService)
  public customTextSignal = this.contextualSupportService.textsSignal();
  private mandateService = inject(MandateService);
  private bsModalRef = inject(BsModalRef);

  ngOnInit(): void {
    this.loadConsents();
  }

  
  async loadConsents(): Promise<void> {
    try{
      const res = await this.mandateService.getConsents();
      this.consentsSignal.set(res);
      this.isLoadingSignal.set(false);
    }
    catch(err){
      console.log(err);
      this.isErrorSignal.set(true);
    }

  }
  public onUpdate(permiso:PermisoDto,index:number){
    this.consentsSignal.update((c)=>{
      c[index] = permiso;
      return c;
    })
    
  }
}
