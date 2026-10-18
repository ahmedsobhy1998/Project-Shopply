import { inject, Injectable, PLATFORM_ID } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { isPlatformBrowser } from '@angular/common';
import { BehaviorSubject, Observable, tap } from 'rxjs';
import { environment } from '../../environments/environment';

@Injectable({ providedIn: 'root' })
export class WishlistService {
  private readonly platformId = inject(PLATFORM_ID);
  private wishlistCountSubject = new BehaviorSubject<number>(0);
  wishlistCount$ = this.wishlistCountSubject.asObservable();

  constructor(private _httpClient: HttpClient) { }

  private get token(): string | null {
    if (isPlatformBrowser(this.platformId)) {
      return localStorage.getItem('token');
    }
    return null;
  }

  private get authHeaders(): any {
    const t = this.token;
    return t ? { headers: { token: t } } : {};
  }

  getLoggedUserWishlist(): Observable<any> {
    return this._httpClient
      .get(`${environment.baseUrl}/api/v1/wishlist`, this.authHeaders)
      .pipe(
        tap((res: any) => {
          if (res?.count !== undefined) {
            this.wishlistCountSubject.next(res.count);
          }
        })
      );
  }

  addProductToWishlist(productId: string): Observable<any> {
    return this._httpClient
      .post(
        `${environment.baseUrl}/api/v1/wishlist`,
        { productId },
        this.authHeaders
      )
      .pipe(
        tap(() => {
          // Re‑fetch wishlist to get fresh count (API response may lack 'count')
          this.getLoggedUserWishlist().subscribe();
        })
      );
  }

  removeProductFromWishlist(productId: string): Observable<any> {
    return this._httpClient
      .delete(`${environment.baseUrl}/api/v1/wishlist/${productId}`, this.authHeaders)
      .pipe(
        tap(() => {
          // Re‑fetch wishlist to update count
          this.getLoggedUserWishlist().subscribe();
        })
      );
  }

  clearWishlistCount(): void {
    this.wishlistCountSubject.next(0);
  }
}