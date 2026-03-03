import {Component, OnInit} from '@angular/core';
import { MxdevComponent } from 'src/app/shared/components/mxdev/mxdev.component';


@Component({
  selector: 'app-document',
  templateUrl: './document.component.html',
  styleUrls: ['./document.component.scss'],
  standalone: true,
  imports: [
    MxdevComponent
  ]
})
export class DocumentComponent implements OnInit {

  doc = null;

  constructor() {
    // This is intentional
  }

  async ngOnInit() {
    // This is intentional
  }

}
