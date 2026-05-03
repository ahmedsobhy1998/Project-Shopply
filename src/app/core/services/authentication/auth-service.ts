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
  private readonly cartService = inject(CartService); // 👈 Inject CartService

  private isAuthenticatedSubject = new BehaviorSubject<boolean>(this.hasToken());
  public isAuthenticated$ = this.isAuthenticatedSubject.asObservable();

  private hasToken(): boolean {
    if (isPlatformBrowser(this.platformId)) {
      return !!localStorage.getItem(this.tokenKey);
    }
    return false;
  }

  sendRegisterForm(data: object): Observable<any> {
    return this._httpClient.post(`${environment.baseUrl}/api/v1/auth/signup`, data);
  }

  sendLoginForm(data: object): Observable<any> {
    return this._httpClient.post(`${environment.baseUrl}/api/v1/auth/signin`, data).pipe(
      tap((res: any) => {
        if (res.token) {
          this.setToken(res.token);
          // Optionally fetch initial cart count after login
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

  logout(): void {
    if (isPlatformBrowser(this.platformId)) {
      localStorage.removeItem(this.tokenKey);
      this.isAuthenticatedSubject.next(false);
      this.cartService.clearCartCount(); // 👈 Reset cart count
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