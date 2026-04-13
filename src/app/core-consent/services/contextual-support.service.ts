import { Injectable, signal, Signal } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import { SopSessionService } from '@banmedica-org/ng-son-of-pandora';
import { from, lastValueFrom, Observable } from 'rxjs';
import { switchMap, map, shareReplay } from 'rxjs/operators';
import { PersistDataService } from './persist-data.service';
import { IText, ITextMap } from 'src/app/shared/components/dynamic-text/model/text.model';
import { ITooltip } from 'src/app/shared/components/dynamic-text/model/tooltip.model';

@Injectable({
  providedIn: 'root'
})
export class ContextualSupportService {

  private _textsSignal = signal<ITextMap | undefined>(undefined);
  private tooltips: any;


  constructor(
    private http: HttpClient,
    private sopSessionService: SopSessionService,
    private persistDataService:PersistDataService
  ) { }


  public  textsSignal() {
    const textSignal = this._textsSignal;
    const value = textSignal();
    if (value == null) {
      throw new Error('textos no extraido, falta fetch')
    }
    return textSignal.asReadonly() as Signal<ITextMap>;
  }
  public async fetchText(): Promise<void> {

    try{

      const user = this.persistDataService.getUser()!;
      const isapre = user.isapre;
      const res = await lastValueFrom(this.http.get<{data:IText[]}>(`${environment.API}/v1/text/group/${isapre}`))
      this._textsSignal.set(this.transformResult(res.data));
  
    }
    catch(err){
      console.log(err);
      throw err;
    }
        
  }


  public async getTooltips(): Promise<any> {
    return new Promise(async (resolve, reject) => {
      if (this.tooltips) {
        resolve(this.tooltips);
      } else {
         console.log('getTooltips');
        const user = this.persistDataService.getUser()!;
        const isapre = user.isapre;
        this.http.get(`${environment.API}/v1/tooltip/group/${isapre}`).toPromise()
          .then((resp: any) => {
            this.tooltips = this.transformResult(resp.data);
            resolve(this.tooltips);
          })
          .catch((error) => {
            reject(error);
          });
      }
    });
  }

  private transformResult(texts: IText[] | ITooltip[]) {
    const result:ITextMap = {};
    for (const text of texts) {
      if (!result[text.section]) {
        result[text.section] = {};
      }
      result[text.section][text.name] = text;
    }

    return result;
  }

  async getImage(section: string, name: string, module: string = this.sopSessionService.getModuleId()): Promise<any> {
    console.log('getImage');
    const isapre = environment.ISAPRE;
    const image:any =  await lastValueFrom(this.http.get(
      `${environment.API}/v1/module/${module}/image/group/${isapre}/section/${section}/name/${name}`
    ));

    return image?.data?.content;
  }

}
