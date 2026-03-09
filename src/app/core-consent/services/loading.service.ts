import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { logger } from '../utils/logger.util';

@Injectable({
  providedIn: 'root'
})
export class LoadingService {
  private readonly loadingSubject = new BehaviorSubject<boolean>(false);
  public readonly loading$: Observable<boolean> = this.loadingSubject.asObservable();
  private activeRequestsCount = 0;

  setLoading(loading: boolean): void {
    try {
      if (loading) {
        this.activeRequestsCount++;
      } else {
        this.activeRequestsCount = Math.max(0, this.activeRequestsCount - 1);
      }
      
      const shouldShowLoading = this.activeRequestsCount > 0;
      
      if (this.loadingSubject.value !== shouldShowLoading) {
        this.loadingSubject.next(shouldShowLoading);
      }
    } catch (error) {
      logger.error('Error en LoadingService.setLoading', error);
    }
  }

  get isLoading(): boolean {
    return this.loadingSubject.value;
  }

  reset(): void {
    this.activeRequestsCount = 0;
    this.loadingSubject.next(false);
  }
}
