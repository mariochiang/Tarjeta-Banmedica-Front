import { Component, OnInit, DestroyRef, inject, ChangeDetectionStrategy, ChangeDetectorRef, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ConsentFacade, } from '../../data/consent.facade';
import { Consent,  } from '../../domain/consent.model';
import { MandateService } from 'src/app/core-consent/services/mandate.service';
import { PermisoDto } from '../../domain/dto/permiso.dto';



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
  private mandateService = inject(MandateService);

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










 


}
