import { ChangeDetectionStrategy, Component, inject, OnInit, signal, WritableSignal } from '@angular/core';
import { UserService } from '../../../../core/auth/services/user/user.service';
import { IUser } from '../../../../core/auth/services/user/model/IUser';
import { CarouselDataEntry } from '../../models/carousel-data-entry';
import { AvatarService } from '../../services/avatar.service';
import { CommonModule } from '@angular/common';
import { SharedModule } from '../../../../shared/shared.module';
import { CategoryDocumentRoutingModule } from '../../../category-document/category-document-routing.module';
import { IBeneficiarie } from '../../../../core/auth/services/user/model/IBeneficiarie';
import { BeneficiarySelected, CarouselUi, IsapreDigitalModule } from '@banmedica-org/isapre-digital';

@Component({
  selector: 'app-carousel',
  templateUrl: './carousel.component.html',
  styleUrls: [ './carousel.component.scss' ],
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    SharedModule,
    CommonModule,
    CategoryDocumentRoutingModule,
    IsapreDigitalModule,
  ]
})
export class CarouselComponent implements OnInit {

  user: WritableSignal< IUser > = signal( undefined );
  carouselData: WritableSignal< CarouselDataEntry[] > = signal( [] );
  beneficiarySelected: WritableSignal< BeneficiarySelected > = signal( undefined );

  private userService: UserService = inject( UserService );
  private avatarService: AvatarService = inject( AvatarService );
  readonly carouselUi: CarouselUi = { familyGroup: true };

  constructor() {
  }

  async ngOnInit() {
    const user = this.userService.getUser();
    this.user.set(user);
    if (user) {
      const carouselData = await this.setCarouselData(user);
      this.carouselData.update(() => carouselData);
    }
  }

  private async setCarouselData( user: IUser ): Promise< CarouselDataEntry[] > {

    const dataCarousel: CarouselDataEntry[] = [];
    const beneficiarios = user?.beneficiarios ?? [];

    beneficiarios.forEach(( b: IBeneficiarie ) => {
      const data = new CarouselDataEntry();
      data.name = `${ b.nombres } ${ b.apellidoPaterno } ${ b.apellidoMaterno }`;
      data.rut = b.rut.toString(10);
      data.dv = b.dv;
      dataCarousel.push( data );
    });

    try {
      if (user?.rut != null) {
        const avatarBase64: string = await this.avatarService.getAvatar( user.rut );
        dataCarousel.forEach(( b: CarouselDataEntry ) => b.avatar = avatarBase64 );
      }
    } catch (error) {
      console.error('Failed to fetch avatar:', error);
    }

    return dataCarousel;
  }

  public selected( event: BeneficiarySelected ): void {
    this.beneficiarySelected.update( () => event );
  }

}
