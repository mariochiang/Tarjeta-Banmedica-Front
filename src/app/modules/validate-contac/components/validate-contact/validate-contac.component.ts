import {
  ChangeDetectionStrategy,
  Component,
  OnInit,
  signal,
  WritableSignal,
} from '@angular/core';
import { UserService } from '../../../../core/auth/services/user/user.service';
import { IUser } from '../../../../core/auth/services/user/model/IUser';
import { CommonModule } from '@angular/common';
import { ValidateContacRoutingModule } from '../../validate-contac-routing.module';
import { IsapreDigitalModule } from '@banmedica-org/isapre-digital';

@Component({
  selector: 'app-validate-contac',
  templateUrl: './validate-contac.component.html',
  styleUrls: [ './validate-contac.component.scss' ],
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    CommonModule,
    ValidateContacRoutingModule,
    IsapreDigitalModule
  ]
})
export class ValidateContacComponent implements OnInit {

  user: WritableSignal<IUser> = signal( undefined );

  validateContactInfoUi: object = {
    enablePhoneField: true,
  };

  validateContactInfoDataEntry: { email: string, phone: string } = {
    email: 'string',
    phone: 'string',
  };

  constructor(private userService: UserService) {
  }

  ngOnInit(): void {
    this.user.update( () => this.userService.getUser() );
    if ( this.user ) {
      this.validateContactInfoDataEntry.email = this.user().email;
      this.validateContactInfoDataEntry.phone = this.user().telefono.toString(10);
    }
  }

}
