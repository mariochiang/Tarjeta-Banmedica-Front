import { Component, inject, Input, OnInit, signal, WritableSignal } from '@angular/core';
import { IText } from 'src/app/shared/components/dynamic-text/model/text.model';
import { DynamicTextService } from './dynamic-text.service';

@Component({
  selector: 'app-dynamic-text',
  templateUrl: './dynamic-text.component.html',
  styleUrls: ['./dynamic-text.component.scss'],
  standalone: true
})
export class DynamicTextComponent implements OnInit {

  dynamicTextService: DynamicTextService = inject( DynamicTextService );
  text: WritableSignal<IText> = signal<IText>( undefined );
  @Input() section: string;
  @Input() name: string;

  constructor() {
  }

  async ngOnInit(): Promise<void> {
    this.text.set( await this.dynamicTextService.getText( this.section, this.name ));
  }

}
