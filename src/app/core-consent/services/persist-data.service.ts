import { Injectable} from '@angular/core';
import { IAfiliateSession, IExcecutive } from '../models/user.model';

@Injectable({
  providedIn: 'root'
})
export class PersistDataService {
  private user: IAfiliateSession | undefined;
  private executive:IExcecutive | null =null;

  constructor() { }

  setUser(user: IAfiliateSession) {
    this.user = user;
  }
  getUser(): IAfiliateSession | undefined {
    return this.user;
  }

  public setExecutive(executive:IExcecutive | null) {
    this.executive = executive;
  }

  public getExecutive() {
    return this.executive;
  }

}
