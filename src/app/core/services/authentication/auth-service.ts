import { HttpClient } from '@angular/common/http';
import { inject, Injectable, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { BehaviorSubject, Observable, tap } from 'rxjs';
import { environment } from '../../environments/environment';
import { CartService } from '../cart/cart-service'; // 👈 Import CartService

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private readonly _httpClient = inject(HttpClient);
  private readonly platformId = inject(PLATFORM_ID);
  private readonly tokenKey = 'token';
  private readonly cartService = inject(CartService);
  private readonly userKey = 'userData';

  private isAuthenticatedSubject = new BehaviorSubject<boolean>(this.hasToken());
  public isAuthenticated$ = this.isAuthenticatedSubject.asObservable();

  private currentUserSubject = new BehaviorSubject<any>(this.getStoredUser());
  public currentUser$ = this.currentUserSubject.asObservable();

  private hasToken(): boolean {
    if (isPlatformBrowser(this.platformId)) {
      return !!localStorage.getItem(this.tokenKey);
    }
    return false;
  }

  getStoredUser(): any {
    if (isPlatformBrowser(this.platformId)) {
      const stored = localStorage.getItem(this.userKey);
      if (stored) {
        try {
          return JSON.parse(stored);
        } catch { }
      }
      // Fallback: decode JWT payload
      const token = this.getToken();
      if (token) {
        try {
          const payload = JSON.parse(atob(token.split('.')[1]));
          return {
            id: payload.id,
            name: payload.name || 'User',
            email: payload.email || '',
            role: payload.role || 'user'
          };
        } catch { }
      }
    }
    return null;
  }

  saveUser(user: any): void {
    if (isPlatformBrowser(this.platformId)) {
      localStorage.setItem(this.userKey, JSON.stringify(user));
      this.currentUserSubject.next(user);
    }
  }

  sendRegisterForm(data: object): Observable<any> {
    return this._httpClient.post(`${environment.baseUrl}/api/v1/auth/signup`, data);
  }

  sendLoginForm(data: object): Observable<any> {
    return this._httpClient.post(`${environment.baseUrl}/api/v1/auth/signin`, data).pipe(
      tap((res: any) => {
        if (res.token) {
          this.setToken(res.token);
          if (res.user) {
            this.saveUser(res.user);
          } else {
            const decoded = this.getStoredUser();
            if (decoded) this.saveUser(decoded);
          }
          this.cartService.getLoggedUserCart().subscribe();
        }
      })
    );
  }

  setToken(token: string): void {
    if (isPlatformBrowser(this.platformId)) {
      localStorage.setItem(this.tokenKey, token);
      this.isAuthenticatedSubject.next(true);
    }
  }

  getToken(): string | null {
    if (isPlatformBrowser(this.platformId)) {
      return localStorage.getItem(this.tokenKey);
    }
    return null;
  }

  updateUserData(data: { name: string; email: string; phone: string }): Observable<any> {
    return this._httpClient.put(`${environment.baseUrl}/api/v1/users/updateMe/`, data, {
      headers: { token: this.getToken() || '' }
    }).pipe(
      tap((res: any) => {
        if (res?.user) {
          this.saveUser(res.user);
        } else {
          const current = this.currentUserSubject.value || {};
          this.saveUser({ ...current, ...data });
        }
      })
    );
  }

  changeMyPassword(data: object): Observable<any> {
    return this._httpClient.put(`${environment.baseUrl}/api/v1/users/changeMyPassword`, data, {
      headers: { token: this.getToken() || '' }
    }).pipe(
      tap((res: any) => {
        if (res?.token) {
          this.setToken(res.token);
        }
      })
    );
  }

  logout(): void {
    if (isPlatformBrowser(this.platformId)) {
      localStorage.removeItem(this.tokenKey);
      localStorage.removeItem(this.userKey);
      this.isAuthenticatedSubject.next(false);
      this.currentUserSubject.next(null);
      this.cartService.clearCartCount();
    }
  }

  isAuthenticated(): boolean {
    return this.hasToken();
  }

  setEmailVerification(data: object): Observable<any> {
    return this._httpClient.post(`${environment.baseUrl}/api/v1/auth/forgotPasswords`, data);
  }

  setCodeVerification(data: object): Observable<any> {
    return this._httpClient.post(`${environment.baseUrl}/api/v1/auth/verifyResetCode`, data);
  }

  resetPassword(data: object): Observable<any> {
    return this._httpClient.put(`${environment.baseUrl}/api/v1/auth/resetPassword`, data);
  }
}