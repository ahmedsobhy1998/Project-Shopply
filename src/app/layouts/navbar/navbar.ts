import { Component, inject, OnInit } from '@angular/core';
import { NavigationEnd, Router, RouterLink, RouterLinkActive } from '@angular/router';
import { AsyncPipe } from '@angular/common';
import { AuthService } from '../../core/services/authentication/auth-service';
import { CartService } from '../../core/services/cart/cart-service';
import { filter, Observable, take } from 'rxjs';
import { WishlistService } from '../../core/services/wishlist/wishlist-service';


@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [RouterLink, RouterLinkActive, AsyncPipe],
  templateUrl: './navbar.html',
  styleUrls: ['./navbar.scss'],
})
export class Navbar implements OnInit {
  private authService = inject(AuthService);
  private cartService = inject(CartService);
  private router = inject(Router);
  private wishlistService = inject(WishlistService);


  wishlistCount$!: Observable<number>;
  isMenuOpen = false;
  isSearchOpen = false;
  isAuthenticated$!: Observable<boolean>;
  cartCount$!: Observable<number>;

  ngOnInit(): void {
    this.isAuthenticated$ = this.authService.isAuthenticated$;
    this.cartCount$ = this.cartService.cartCount$;
    this.wishlistCount$ = this.wishlistService.wishlistCount$;

    // Fetch both cart and wishlist counts if already logged in
    this.router.events
      .pipe(filter(event => event instanceof NavigationEnd))
      .subscribe(() => {
        this.isAuthenticated$.pipe(take(1)).subscribe(isAuth => {
          if (isAuth) {
            this.wishlistService.getLoggedUserWishlist().subscribe();
          }
        });
      });


    // Fetch wishlist count if authenticated
    this.isAuthenticated$.pipe(take(1)).subscribe(isAuth => {
      if (isAuth) {
        this.cartService.getLoggedUserCart().subscribe();
        this.wishlistService.getLoggedUserWishlist().subscribe();  // update count
      }
    });
  }

  toggleMenu(): void {
    this.isMenuOpen = !this.isMenuOpen;
  }

  toggleSearch(): void {
    this.isSearchOpen = !this.isSearchOpen;
  }

  signOut(): void {
    this.cartService.clearCartCount();
    this.wishlistService.clearWishlistCount();
    this.authService.logout();
    this.router.navigate(['/login']);
  }
}