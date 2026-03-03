import { Component, OnInit } from '@angular/core';
import { SharedModule } from '../../../../shared/shared.module';
import { CommonModule } from '@angular/common';
import { CategoryDocumentRoutingModule } from '../../../category-document/category-document-routing.module';
import { calendarUI, IsapreDigitalModule } from '@banmedica-org/isapre-digital';
// Todo: Use component isolation
@Component({
  selector: 'app-calendar',
  templateUrl: './calendar.component.html',
  styleUrls: ['./calendar.component.scss'],
  standalone: true,
  imports: [
    SharedModule,
    CommonModule,
    CategoryDocumentRoutingModule,
    IsapreDigitalModule,
  ]
})
export class CalendarComponent implements OnInit {

  output: any;
  calendarUi: calendarUI;

  constructor() {
    // This is intentional
  }

  ngOnInit(): void {
    this.calendarUi = {
      inlineCalendar: false,
      disabled: false,
      label: 'Calendario',
      max: new Date('2021'),
      min: new Date('2000'),
      limitedRange: true,
      placeholder: 'Selecciona una fecha',
      range: false,
    };
  }

  public getCalendarData(event): void {
    this.output = event;
  }
}
