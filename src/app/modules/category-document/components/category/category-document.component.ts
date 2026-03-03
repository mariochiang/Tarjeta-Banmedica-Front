import { Component } from '@angular/core';
import { SharedModule } from '../../../../shared/shared.module';
import { CommonModule } from '@angular/common';
import { CategoryDocumentRoutingModule } from '../../category-document-routing.module';
import { IsapreDigitalModule } from '@banmedica-org/isapre-digital';
import { Rows } from '@banmedica-org/isapre-digital/models/tablelist.model';

@Component({
  selector: 'app-category-document',
  templateUrl: './category-document.component.html',
  styleUrls: [ './category-document.component.scss' ],
  standalone: true,
  imports: [
    SharedModule,
    CommonModule,
    CategoryDocumentRoutingModule,
    IsapreDigitalModule,
  ]
})
export class CategoryDocumentComponent {

  rows: Rows[] = [
    {
      item: 'item',
      qty: 2,
      namelink: 'namelink'
    }
  ];
  colhead: string[] = [ 'uno', 'dos', 'tres' ];
  wait: boolean;
  download: string;

  constructor() {
    // This is intentional
  }

  public down(event): void {
    this.download = event;
  }

}
