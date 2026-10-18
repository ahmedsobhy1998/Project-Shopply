import { HttpClient } from '@angular/common/http';
import { inject, Injectable, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { BehaviorSubject, Observable, tap } from 'rxjs';
import { environment } from '../../environments/environment';

@Injectable({ providedIn: 'root' })
export class CartService {
  private readonly platformId = inject(PLATFORM_ID);

  // Reactive cart count
  private cartCountSubject = new BehaviorSubject<number>(0);
  cartCount$ = this.cartCountSubject.asObservable();

  constructor(private _httpClient: HttpClient) { }

  // Helper to always get fresh token
  private get token(): string | null {
    if (isPlatformBrowser(this.platformId)) {
      return localStorage.getItem('token');
    }
    return null;
  }

  private get authHeaders(): { headers: { token: string } } | {} {
    const t = this.token;
    return t ? { headers: { token: t } } : {};
  }

  // Fetch cart and update count
  getLoggedUserCart(): Observable<any> {
    return this._httpClient.get(`${environment.baseUrl}/api/v1/cart`, this.authHeaders)
      .pipe(
        tap((res: any) => {
          if (res?.numOfCartItems !== undefined) {
            this.cartCountSubject.next(res.numOfCartItems);
          }
        })
      );
  }

  addProductToCart(id: string): Observable<any> {
    return this._httpClient.post(`${environment.baseUrl}/api/v1/cart`,
      { productId: id },
      this.authHeaders
    ).pipe(
      tap((res: any) => {
        if (res?.numOfCartItems !== undefined) {
          this.cartCountSubject.next(res.numOfCartItems);
        }
      })
    );
  }

  removeSpecificCartItem(id: string): Observable<any> {
    return this._httpClient.delete(`${environment.baseUrl}/api/v1/cart/${id}`, this.authHeaders)
      .pipe(
        tap((res: any) => {
          if (res?.numOfCartItems !== undefined) {
            this.cartCountSubject.next(res.numOfCartItems);
          }
        })
      );
  }

  updateProductQuantity(id: string, newCount: number): Observable<any> {
    return this._httpClient.put(`${environment.baseUrl}/api/v1/cart/${id}`,
      { count: newCount },
      this.authHeaders
    ).pipe(
      tap((res: any) => {
        if (res?.numOfCartItems !== undefined) {
          this.cartCountSubject.next(res.numOfCartItems);
        }
      })
    );
  }

  // Call this on logout to reset count
  clearCartCount(): void {
    this.cartCountSubject.next(0);
  }
}