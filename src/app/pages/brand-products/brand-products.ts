import { Component, inject, OnInit, ChangeDetectorRef } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { CurrencyPipe, SlicePipe } from '@angular/common';
import { CardModule } from 'primeng/card';
import { ButtonModule } from 'primeng/button';
import { ToastModule } from 'primeng/toast';
import { MessageService } from 'primeng/api';
import { ProductsService } from '../../core/services/products/products-service';
import { CartService } from '../../core/services/cart/cart-service';
import { WishlistService } from '../../core/services/wishlist/wishlist-service';

@Component({
  selector: 'app-brand-products',
  standalone: true,
  imports: [
    CurrencyPipe,
    SlicePipe,
    RouterLink,
    CardModule,
    ButtonModule,
    ToastModule,
  ],
  providers: [MessageService],
  templateUrl: './brand-products.html',
  styleUrl: './brand-products.scss',
})
export class BrandProducts implements OnInit {
  private route = inject(ActivatedRoute);
  private productsService = inject(ProductsService);
  private cartService = inject(CartService);
  private wishlistService = inject(WishlistService);
  private messageService = inject(MessageService);
  private cdr = inject(ChangeDetectorRef);

  brandId: string | null = null;
  brandName: string = '';
  products: any[] = [];
  isLoading = true;
  errorMessage: string | null = null;

  ngOnInit(): void {
    this.brandId = this.route.snapshot.paramMap.get('id');
    if (!this.brandId) {
      this.errorMessage = 'No brand specified.';
      this.isLoading = false;
      return;
    }
    this.loadProducts();
  }

  loadProducts(): void {
    this.isLoading = true;
    this.errorMessage = null;

    // Fetch all products and filter by brand (client side)
    this.productsService.getAllProducts().subscribe({
      next: (res) => {
        const allProducts = res.data || [];
        this.products = allProducts.filter(
          (p: any) => p.brand?._id === this.brandId || p.brand === this.brandId
        );
        // Set brand name from the first product (if any)
        if (this.products.length > 0 && this.products[0].brand?.name) {
          this.brandName = this.products[0].brand.name;
        }
        this.isLoading = false;
        this.cdr.markForCheck();
      },
      error: (err) => {
        console.error('Error loading products:', err);
        this.errorMessage = 'Failed to load products.';
        this.isLoading = false;
        this.cdr.markForCheck();
      },
    });
  }

  addProductToCart(id: string): void {
    // same as in Products component
    this.cartService.addProductToCart(id).subscribe({
      next: () => this.messageService.add({ severity: 'success', summary: 'Cart', detail: 'Added to cart', life: 2000 }),
      error: (err) => this.messageService.add({ severity: 'error', summary: 'Error', detail: err.error?.message || 'Failed', life: 3000 })
    });
  }

  addProductToWishlist(id: string): void {
    this.wishlistService.addProductToWishlist(id).subscribe({
      next: () => this.messageService.add({ severity: 'success', summary: 'Wishlist', detail: 'Added to wishlist', life: 2000 }),
      error: (err) => this.messageService.add({ severity: 'error', summary: 'Error', detail: err.error?.message || 'Failed', life: 3000 })
    });
  }
}