import { CommonModule } from '@angular/common';
import { Component, Input } from '@angular/core';
import { environment } from '../../../../environments/environment';

@Component({
    selector: 'bm-frequent-questions',
    standalone: true,
    imports: [CommonModule],
    templateUrl: './frequent-questions.component.html',
    styleUrl: './frequent-questions.component.scss'
})
export class FrequentQuestionsComponent {
  @Input() customText: any;
  img!: string;
  questions?: any = [
  
  ]
  constructor () {
    this.img = environment.ISAPRE === 'B' ? 'assets/img/BM FAQ.svg' : 'assets/img/VT FAQ.svg'
  }
  ngOnInit(): void {
    this.processQuestions()
    
  }
  processQuestions() {
    // el numero esta en el framework definido
    const numberOfItems = parseInt(this.customText.questions.number.content, 10);

    // Extraer los títulos
    const titles = Object.keys(this.customText.questions)
      .filter(key => key.startsWith('question'))
      .map(key => this.customText.questions[key].content);
    const answers = Object.keys(this.customText.questions)
      .filter(key => key.startsWith('answer'))
      .map(key => this.customText.questions[key].content);
    // Generar el arreglo
    const array = Array.from({ length: numberOfItems }, (_, index) => ({
      id: index + 1,
      title: titles[index] || 'Título por defecto',
      answer: answers[index] || 'Respuesta por defecto',
      expanded: false
    }));
    this.questions = array;

  }

  collapse(event: Event, id: number) {
    event.preventDefault();
    event.stopPropagation();
    if (!this.questions?.length) {
      return;
    }
    const pos = this.questions.findIndex((e: { id: number }) => e.id === id);
    if (pos === -1) {
      return;
    }
    this.questions = this.questions.map((question: any, index: number) => ({
      ...question,
      expanded: index === pos ? !question.expanded : false
    }));
  }
}
