import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  DestroyRef,
  ElementRef,
  ViewChild,
  inject,
  OnInit
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { finalize, timeout } from 'rxjs';
import { ConsentFacade, ConsentOperationResult } from '../../../consent/data/consent.facade';
import {
  Consent,
  ConsentRegistryStatus,
  ConsentStatus
} from '../../../consent/domain/consent.model';
import { extractErrorMessage } from '../../../../shared/utils/error-handler.util';
import { ErrorNotificationService } from '../../../../core-consent/services/error-notification.service';
import { environment } from '../../../../../environments/environment';
import { createDigitalBenefitsCardConsent } from '../../data/digital-benefits-consent.stub';

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

@Component({
  selector: 'app-digital-benefits-landing',
  standalone: false,
  templateUrl: './digital-benefits-landing.component.html',
  styleUrls: ['./digital-benefits-landing.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class DigitalBenefitsLandingComponent implements OnInit {
  @ViewChild('categoriesCarousel', { static: false })
  categoriesCarousel!: ElementRef<HTMLDivElement>;

  showAuthorizedView = false;
  isModalOpen = false;
  modalOperationLoading = false;
  activeCategoryIndex = 0;
  consent: Consent = createDigitalBenefitsCardConsent();

  readonly faqItems: FaqItem[] = [
    {
      id: '1',
      question: '¿Qué es la Tarjeta Digital de Beneficios?',
      answer:
        'Es tu tarjeta digital que te permite acceder  a descuentos en establecimientos en convenio desde tu celular.'
    },
    {
      id: '2',
      question: '¿Tiene algún costo?',
      answer: 'No. El servicio de Tarjeta Digital de Beneficios no tiene costo para el afiliado.'
    },
    {
      id: '3',
      question: '¿Qué es una billetera digital?',
      answer:
        'Es la aplicación de tu celular (por ejemplo Google Wallet o Apple Wallet) donde puedes guardar tarjetas digitales de forma segura.'
    },
    {
      id: '4',
      question: '¿Necesito descargar una app?',
      answer:
        'Para guardar la tarjeta en tu celular puedes usar la billetera digital que ya tengas instalada o descargarla desde la tienda de aplicaciones.'
    },
    {
      id: '5',
      question: '¿Cómo uso mi tarjeta digital de beneficios?',
      answer:
        'Una vez autorizada y guardada en tu billetera, preséntala en los establecimientos en convenio según las indicaciones de cada comercio.'
    }
  ];

  readonly faqCustomText = this.buildFaqCustomText();

  readonly categoryLabels = ['Salud', 'Educación', 'Entretención', 'Bienestar'];

  categories = [
    {
      title: 'Salud',
      description: 'Beneficios orientados al cuidado de tu salud y la de tu familia.',
      image:
        'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="120" height="120"><rect width="120" height="120" fill="%23dddddd"/><text x="60" y="65" font-size="14" text-anchor="middle" fill="%23333">IMG</text></svg>',
      imageAlt: 'Categoría Salud'
    },
    {
      title: 'Bienestar',
      description: 'Beneficios para apoyar tu bienestar físico y mental.',
      image: 'assets/images/categories/bienestar.png',
      imageAlt: 'Categoría Bienestar'
    },
    {
      title: 'Educación',
      description: 'Descuentos y beneficios relacionados con educación y aprendizaje.',
      image: 'assets/images/categories/educacion.png',
      imageAlt: 'Categoría Educación'
    },
    {
      title: 'Entretención',
      description: 'Beneficios para disfrutar actividades, panoramas y tiempo libre.',
      image: 'assets/images/categories/entretencion.png',
      imageAlt: 'Categoría Entretención'
    },
    {
      title: 'Vida diaria',
      description: 'Beneficios pensados para resolver necesidades del día a día.',
      image: 'assets/images/categories/vida-diaria.png',
      imageAlt: 'Categoría Vida diaria'
    },
    {
      title: 'Mascotas',
      description: 'Beneficios para el cuidado y bienestar de tus mascotas.',
      image: 'assets/images/categories/mascotas.png',
      imageAlt: 'Categoría Mascotas'
    }
  ];

  private consentFacade = inject(ConsentFacade);
  private destroyRef = inject(DestroyRef);
  private cdr = inject(ChangeDetectorRef);
  private errorNotificationService = inject(ErrorNotificationService);

  ngOnInit(): void {
    if (!environment.enableMockData) {
      this.consentFacade
        .getConsents()
        .pipe(takeUntilDestroyed(this.destroyRef))
        .subscribe({
          next: (list) => {
            const fromApi = list?.find((c) => c.type === this.consent.type || c.token === this.consent.token);
            if (fromApi) {
              this.consent = fromApi;
              if (
                fromApi.status === ConsentStatus.AUTHORIZED ||
                fromApi.estado_registro === ConsentRegistryStatus.AUTORIZADO
              ) {
                this.showAuthorizedView = true;
              }
              this.cdr.markForCheck();
            }
          },
          error: () => this.cdr.markForCheck()
        });
    }
  }

  openMandateModal(): void {
    this.isModalOpen = true;
    this.cdr.markForCheck();
  }

  onModalClose(): void {
    if (this.modalOperationLoading) {
      return;
    }
    this.isModalOpen = false;
    this.cdr.markForCheck();
  }

  onModalAuthorize(consent: Consent): void {
    const token = consent?.token?.trim();
    if (!token) {
      this.errorNotificationService.showError('Token de consentimiento inválido');
      this.isModalOpen = false;
      this.cdr.markForCheck();
      return;
    }

    this.modalOperationLoading = true;
    this.cdr.markForCheck();

    const cleanup = () => {
      this.modalOperationLoading = false;
      this.cdr.markForCheck();
    };

    const timeoutId = setTimeout(() => cleanup(), environment.cleanupTimeout);

    this.consentFacade
      .authorizeConsent(token)
      .pipe(
        timeout(environment.apiTimeout),
        takeUntilDestroyed(this.destroyRef),
        finalize(() => {
          clearTimeout(timeoutId);
          cleanup();
        })
      )
      .subscribe({
        next: (result) => {
          const operationResult = result as ConsentOperationResult;
          this.isModalOpen = false;
          if (operationResult.success) {
            this.showAuthorizedView = true;
            this.errorNotificationService.showSuccess('Autorizaste tu tarjeta Digital de Beneficios.');
          } else {
            this.errorNotificationService.showErrorWithCorrelationId(
              operationResult.error || 'Error al autorizar',
              undefined
            );
          }
          this.cdr.markForCheck();
        },
        error: (error) => {
          this.isModalOpen = false;
          const correlationId = (error as { correlationId?: string })?.correlationId;
          this.errorNotificationService.showErrorWithCorrelationId(extractErrorMessage(error), correlationId);
          this.cdr.markForCheck();
        }
      });
  }

  onWalletHelpClick(event: Event): void {
    event.preventDefault();
    this.cdr.markForCheck();
    setTimeout(() => document.getElementById('collapse3')?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 0);
  }

  onCategoriesScroll(): void {
    if (!this.categoriesCarousel) {
      return;
    }

    const container = this.categoriesCarousel.nativeElement;
    const cardWidth = 251 + 12;
    const rawIndex = Math.round(container.scrollLeft / cardWidth);
    const maxIndex = Math.max(this.categories.length - 1, 0);
    const nextIndex = Math.min(Math.max(rawIndex, 0), maxIndex);

    if (this.activeCategoryIndex !== nextIndex) {
      this.activeCategoryIndex = nextIndex;
      this.cdr.markForCheck();
    }
  }

  goToCategorySlide(index: number): void {
    if (!this.categoriesCarousel) {
      return;
    }

    const safeIndex = Math.min(Math.max(index, 0), this.categories.length - 1);
    const container = this.categoriesCarousel.nativeElement;
    const cardWidth = 251 + 12;

    container.scrollTo({
      left: safeIndex * cardWidth,
      behavior: 'smooth'
    });

    if (this.activeCategoryIndex !== safeIndex) {
      this.activeCategoryIndex = safeIndex;
      this.cdr.markForCheck();
    }
  }

  private buildFaqCustomText(): { questions: Record<string, { content: string }> } {
    const questions: Record<string, { content: string }> = {
      number: { content: String(this.faqItems.length) }
    };
    this.faqItems.forEach((item, index) => {
      const n = index + 1;
      questions['question' + n] = { content: item.question };
      questions['answer' + n] = { content: item.answer };
    });
    return { questions };
  }
}