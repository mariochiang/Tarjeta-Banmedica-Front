import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { jwtDecode } from 'jwt-decode';
import { UserSession, UserRole, DecodedToken } from '../models/user.model';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private readonly TOKEN_KEY = 'auth_token';
  private readonly SESSION_KEY = 'user_session';
  
  private currentSession$ = new BehaviorSubject<UserSession | null>(null);

  constructor() {
    this.loadSessionFromStorage();
  }

  getToken(): string | null {
    return localStorage.getItem(this.TOKEN_KEY);
  }

  getSession(): UserSession | null {
    return this.currentSession$.value;
  }

  getSession$(): Observable<UserSession | null> {
    return this.currentSession$.asObservable();
  }

  setToken(token: string): void {
    localStorage.setItem(this.TOKEN_KEY, token);
    this.updateSessionFromToken(token);
  }

  setSession(session: UserSession): void {
    localStorage.setItem(this.TOKEN_KEY, session.token);
    localStorage.setItem(this.SESSION_KEY, JSON.stringify(session));
    this.currentSession$.next(session);
  }

  clearSession(): void {
    localStorage.removeItem(this.TOKEN_KEY);
    localStorage.removeItem(this.SESSION_KEY);
    this.currentSession$.next(null);
  }

  isAuthenticated(): boolean {
    const token = this.getToken();
    if (!token) {
      return false;
    }
    
    if (this.isTokenExpired(token)) {
      this.clearSession();
      return false;
    }
    
    return true;
  }

  getRole(): UserRole | null {
    const session = this.getSession();
    return session?.role || null;
  }

  getRutAfiliado(): string | null {
    const session = this.getSession();
    return session?.rutAfiliado || null;
  }

  getRutBeneficiario(): string | null {
    const session = this.getSession();
    return session?.rutBeneficiario || null;
  }

  private loadSessionFromStorage(): void {
    const token = this.getToken();
    if (token && !this.isTokenExpired(token)) {
      const sessionStr = localStorage.getItem(this.SESSION_KEY);
      if (sessionStr) {
        try {
          const session = JSON.parse(sessionStr) as UserSession;
          this.currentSession$.next(session);
        } catch {
          this.updateSessionFromToken(token);
        }
      } else {
        this.updateSessionFromToken(token);
      }
    } else {
      this.clearSession();
    }
  }

  private updateSessionFromToken(token: string): void {
    try {
      const decoded = this.decodeToken(token);
      const session: UserSession = {
        token,
        rutAfiliado: decoded.rutAfiliado || '',
        rutBeneficiario: decoded.rutBeneficiario,
        role: this.mapRole(decoded.role)
      };
      
      localStorage.setItem(this.SESSION_KEY, JSON.stringify(session));
      this.currentSession$.next(session);
    } catch {
      this.clearSession();
    }
  }

  // ASA 27-02-2026 - Decodifica JWT usando librería estándar jwt-decode
  private decodeToken(token: string): DecodedToken {
    try {
      return jwtDecode<DecodedToken>(token);
    } catch {
      return {};
    }
  }

  private isTokenExpired(token: string): boolean {
    try {
      const decoded = this.decodeToken(token);
      if (!decoded.exp) {
        return false;
      }
      const expirationDate = new Date(decoded.exp * 1000);
      return expirationDate < new Date();
    } catch {
      return true;
    }
  }

  private mapRole(role?: string): UserRole {
    if (!role) {
      return UserRole.AFILIADO;
    }
    
    const roleUpper = role.toUpperCase();
    if (roleUpper === 'CARGA' || roleUpper === 'CARGA_AFILIADO') {
      return UserRole.CARGA;
    }
    if (roleUpper === 'EJECUTIVO' || roleUpper === 'EJECUTIVO_BANMEDICA') {
      return UserRole.EJECUTIVO;
    }
    
    return UserRole.AFILIADO;
  }
}
