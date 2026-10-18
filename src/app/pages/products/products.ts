import { Component, inject, OnInit, OnDestroy, ChangeDetectorRef } from '@angular/core';
import { ProductsService } from '../../core/services/products/products-service';
import { CategoriesService } from '../../core/services/categories/categories-service';
import { CartService } from '../../core/services/cart/cart-service';
import { WishlistService } from '../../core/services/wishlist/wishlist-service';
import { IProduct } from '../../shared/interfaces/products/iproduct';
import { ICategory } from '../../shared/interfaces/categories/icategory';
import { CardModule } from 'primeng/card';
import { ButtonModule } from 'primeng/button';
import { CurrencyPipe, SlicePipe } from '@angular/common';
import { RouterLink, NavigationEnd, Router } from '@angular/router';
import { filter, Subscription, forkJoin, finalize } from 'rxjs';
import { MessageService } from 'primeng/api';
import { ToastModule } from 'primeng/toast';

import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-products',
  standalone: true,
  imports: [CardModule, ButtonModule, CurrencyPipe, SlicePipe, RouterLink, ToastModule, FormsModule],
  providers: [MessageService],
  templateUrl: './products.html',
  styleUrl: './products.scss',
})
export class Products implements OnInit, OnDestroy {
  products: IProduct[] = [];
  categories: ICategory[] = [];
  isLoading = true;
  errorMessage: string | null = null;
  searchQuery = '';
  selectedCategory = '';

  get filteredProducts(): IProduct[] {
    return this.products.filter(product => {
      const matchesSearch = !this.searchQuery.trim() || 
        product.title.toLowerCase().includes(this.searchQuery.trim().toLowerCase());
      const matchesCat = !this.selectedCategory || 
        product.category?._id === this.selectedCategory ||
        product.category?.name === this.selectedCategory;
      return matchesSearch && matchesCat;
    });
  }

  private readonly productService = inject(ProductsService);
  private readonly categoryService = inject(CategoriesService);
  private readonly cartService = inject(CartService);
  private readonly wishlistService = inject(WishlistService);
  private readonly messageService = inject(MessageService);
  private readonly router = inject(Router);
  private readonly cdr = inject(ChangeDetectorRef);
  private navigationSubscription?: Subscription;

  ngOnInit(): void {
    this.loadData();
    this.navigationSubscription = this.router.events
      .pipe(filter(event => event instanceof NavigationEnd && this.router.url === '/products'))
      .subscribe(() => this.loadData());
  }

  loadData(): void {
    this.isLoading = true;
    this.errorMessage = null;
    this.cdr.markForCheck();

    forkJoin({
      products: this.productService.getAllProducts(),
      categories: this.categoryService.getAllCategories()
    })
      .pipe(
        finalize(() => {
          this.isLoading = false;
          this.cdr.markForCheck();
        })
      )
      .subscribe({
        next: (result) => {
          this.products = result.products.data;
          this.categories = result.categories.data;
        },
        error: (err) => {
          console.error('Failed to load data:', err);
          this.errorMessage = 'Failed to load content. Please refresh.';
          this.messageService.add({
            severity: 'error',
            summary: 'Error',
            detail: 'Failed to load products',
            life: 3000
          });
        }
      });
  }

  addProductToCart(id: string): void {
    this.cartService.addProductToCart(id).subscribe({
      next: () => {
        this.messageService.add({
          severity: 'success',
          summary: 'Cart',
          detail: 'Product added to cart',
          life: 2000
        });
      },
      error: (err) => {
        this.messageService.add({
          severity: 'error',
          summary: 'Error',
          detail: err.error?.message || 'Could not add to cart',
          life: 3000
        });
      }
    });
  }

  addProductToWishlist(productId: string): void {
    this.wishlistService.addProductToWishlist(productId).subscribe({
      next: () => {
        this.messageService.add({
          severity: 'success',
          summary: 'Wishlist',
          detail: 'Product added to wishlist',
          life: 2000
        });
      },
      error: (err) => {
        this.messageService.add({
          severity: 'error',
          summary: 'Error',
          detail: err.error?.message || 'Could not add to wishlist',
          life: 3000
        });
      }
    });
  }

  ngOnDestroy(): void {
    this.navigationSubscription?.unsubscribe();
  }
}