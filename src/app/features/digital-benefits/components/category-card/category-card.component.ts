import { Component, Input } from '@angular/core';

@Component({
    selector: 'app-category-card',
    templateUrl: './category-card.component.html',
    styleUrls: ['./category-card.component.scss'],
    standalone: false
})
export class CategoryCardComponent {
  @Input() title = '';
  @Input() description = '';
  @Input() image = '';
  @Input() imageAlt = '';
}