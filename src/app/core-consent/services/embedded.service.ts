import { Injectable } from "@angular/core";
import { PersistDataService } from "./persist-data.service";

@Injectable({
  providedIn: "root",
})
export class EmbeddedService {
  private isEmbedded = false;
  private isApp = false;
  autoAtencion = false;
  constructor(private persistentDataService: PersistDataService) {}

  public setApp() {
    this.isApp = true;
  }
  public getIsApp() {
    return this.isApp;
  }

  public async configurarEmbebido() {
    this.autoAtencion = await this.isModuloAutoatencion();
    let embebido = false;
    if (this.autoAtencion) {
      embebido = true;
      (window as any).dataLayer.push({
        canal: "MAA",
      });
    } else {
      if (this.isApp) {
        embebido = true;
        (window as any).dataLayer.push({
          canal: "APP",
        });
      }
      this.isEmbedded = embebido;
    }
  }

  public getIsEmbedded(): boolean {
    return this.isEmbedded;
  }

  public blobToBase64(blob: Blob) {
    return new Promise((resolve, _) => {
      const reader = new FileReader();
      reader.onloadend = () => resolve(reader.result);
      reader.readAsDataURL(blob);
    });
  }

  isModuloAutoatencion(): boolean {
    const affiliate = this.persistentDataService.getUser();
    if(!affiliate){
      return false;
    }
    return affiliate.origin != null && affiliate.origin === "MAA";
  }
}
