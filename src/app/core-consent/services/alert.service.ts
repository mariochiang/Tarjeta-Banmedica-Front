import { Injectable } from '@angular/core';
import { ToastrService } from 'ngx-toastr';


@Injectable({
  providedIn: 'root'
})
export class AlertService {

  constructor(private toastr:ToastrService){

  }
   
  error(message:string){
    this.openAlert(message,'danger')
  }
  success(message:string){
    this.openAlert(message,'success')
  }
  info(message:string){
    this.openAlert(message,'info')
  }
  warning(message:string){
    this.openAlert(message,'warning')
  }


  private openAlert(message:string,tipo:string){
    this.toastr.show(message,
      undefined,
      {
        toastClass: `alert alert-${tipo} alert-dismissible p-3 fade show`,
        messageClass:'toast-message w-100',
        tapToDismiss:false,
        closeButton:true
        
      }
    );
  }
}
