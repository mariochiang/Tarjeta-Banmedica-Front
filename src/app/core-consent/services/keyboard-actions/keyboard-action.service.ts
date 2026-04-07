import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { PersistDataService } from '../persist-data.service';

@Injectable({
  providedIn: 'root'
})
export class KeyboardActionService {

  private open: BehaviorSubject<string | undefined> = new BehaviorSubject<string | undefined>(undefined);

  constructor(private persistentDataService:PersistDataService) { }

  blobToBase64(blob: Blob): Promise<string> {
    return new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        const base64String = reader.result as string;
        const base64Data = base64String.substring(base64String.indexOf(';base64,') + ';base64,'.length);
        resolve(base64Data);
      };
      reader.onerror = reject;
      reader.readAsDataURL(blob);
    });
  }




  async getIsapre(): Promise<string> {

    const affiliate = this.persistentDataService.getUser();

    return affiliate.isapre;
  }

  obtenerValor(): Observable<string | undefined> {
    return this.open.asObservable();
  }

  cambioEstado(value: string | undefined): void {
    this.open.next(value);    
  }


  focusElement(clickedElement: HTMLInputElement) {
    let keyboardHeight = 600;

    const elemKeyboards = document.getElementsByClassName("simple-keyboard");
    if (elemKeyboards.length) {
      keyboardHeight = elemKeyboards[0].getBoundingClientRect().height;
    }
    const keyboardMargin = document.getElementById("keyboard-margin");
    if (Number(keyboardMargin!.style.height.replace(/\D/g, '')) < 600){
      keyboardMargin!.style.height = keyboardHeight + "px";
    }

    setTimeout(() => {
      const rect = clickedElement.getBoundingClientRect();
      const positionClickedElement = rect.top + window.scrollY;

      const top =
        positionClickedElement -
        document.documentElement.clientHeight / 2 +
        keyboardHeight / 2;

      window.scrollTo({
        left: 0,
        top,
        behavior: "smooth",
      });
      clickedElement.focus();
    }, 50);
  }

  public blobToBase64Responsive(blob:Blob) {
    return new Promise((resolve, _) => {
      const reader = new FileReader();
      reader.onloadend = () => resolve(reader.result);
      reader.readAsDataURL(blob);
    });
  }

}
