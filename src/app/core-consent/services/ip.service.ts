import { Injectable } from '@angular/core';
import { HttpBackend, HttpClient } from '@angular/common/http';
import { BehaviorSubject, fromEvent, merge, of } from 'rxjs';
import { map, switchMap, tap } from 'rxjs/operators';

@Injectable({
  providedIn: 'root'
})
export class IpService {
  private ipUrl = 'https://ipify.org';
  
  private ipSubject = new BehaviorSubject<string>('');
  public currentIp$ = this.ipSubject.asObservable();
  private http :HttpClient;
  constructor(private readonly handler: HttpBackend) {
    this.http = new HttpClient(handler);
    this.initIpMonitoring();
  }

  private initIpMonitoring() {
    merge(
      of(navigator.onLine),
      fromEvent(window, 'online').pipe(map(() => true)),
      fromEvent(window, 'offline').pipe(map(() => false))
    ).pipe(
      switchMap(isOnline => isOnline ? this.fetchIp() : of(null))
    ).subscribe();
  }

  public fetchIp() {
    return this.http.get<{ip: string}>(this.ipUrl).pipe(
      tap(res => {
        this.ipSubject.next(res.ip);
        console.log('IP Actualizada:', res.ip);
      })
    );
  }

  public getSyncIp(): string {
    return this.ipSubject.value;
  }
}