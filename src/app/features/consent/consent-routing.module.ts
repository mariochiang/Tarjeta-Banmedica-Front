import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { ManagePermissionsComponent } from './pages/manage-permissions/manage-permissions.component';

const routes: Routes = [
  {
    path: '',
    component: ManagePermissionsComponent
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class ConsentRoutingModule { }
