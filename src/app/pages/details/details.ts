import { ChangeDetectorRef, Component, inject, OnInit } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { ProductsService } from '../../core/services/products/products-service';
import { CartService } from '../../core/services/cart/cart-service';
import { IProduct } from '../../shared/interfaces/products/iproduct';
import { CurrencyPipe } from '@angular/common';
import { ToastModule } from 'primeng/toast';
import { MessageService } from 'primeng/api';
import { WishlistService } from '../../core/services/wishlist/wishlist-service';

@Component({
  selector: 'app-details',
  standalone: true,
  imports: [CurrencyPipe, RouterLink, ToastModule],
  providers: [MessageService],
  templateUrl: './details.html',
  styleUrl: './details.scss',
})
export class Details implements OnInit {
  private readonly _activatedRoute = inject(ActivatedRoute);
  private readonly _productsService = inject(ProductsService);
  private readonly _cartService = inject(CartService);
  private readonly _wishlistService = inject(WishlistService);
  private readonly messageService = inject(MessageService);
  private readonly cdr = inject(ChangeDetectorRef);

  product: IProduct | null = null;
  quantity: number = 1;
  selectedImage: string = '';
  isLoading: boolean = true;
  errorMessage: string | null = null;

  ngOnInit(): void {
    const productId = this._activatedRoute.snapshot.paramMap.get('id');
    console.log('Route product ID:', productId);

    if (!productId) {
      this.errorMessage = 'No product ID provided.';
      this.isLoading = false;
      return;
    }

    this.loadProduct(productId);
  }

  loadProduct(productId: string): void {
    this.isLoading = true;
    this.errorMessage = null;

    this._productsService.getSpecificProduct(productId).subscribe({
      next: (res) => {
        console.log('API response:', res);
        if (res.data) {
          this.product = res.data;
          this.selectedImage = res.data.imageCover;
        } else {
          this.errorMessage = 'Product data not found in response.';
        }
        this.isLoading = false;
        this.cdr.markForCheck();
      },
      error: (err) => {
        console.error('Error:', err);
        this.errorMessage = `Failed to load product (${err.status}). Please try again.`;
        this.isLoading = false;
        this.cdr.markForCheck();
      }
    });
  }

  incrementQuantity(): void {
    if (this.product && this.quantity < this.product.quantity) {
      this.quantity++;
    }
  }

  decrementQuantity(): void {
    if (this.quantity > 1) {
      this.quantity--;
    }
  }

  addToCart(): void {
    if (!this.product || this.product.quantity < 1) {
      this.messageService.add({
        severity: 'warn',
        summary: 'Unavailable',
        detail: 'This product is out of stock.',
      });
      return;
    }

    this._cartService.addProductToCart(this.product._id).subscribe({
      next: (res) => {
        console.log('Added to cart', res);
        this.messageService.add({
          severity: 'success',
          summary: 'Added to Cart',
          detail: `${this.product?.title} has been added to your cart.`,
        });
      },
      error: (err) => {
        console.error('Add to cart failed', err);
        this.messageService.add({
          severity: 'error',
          summary: 'Error',
          detail: 'Could not add item to cart. Please try again.',
        });
      }
    });
  }

  toggleWishlist(): void {
    if (!this.product) return;

    this._wishlistService.addProductToWishlist(this.product._id).subscribe({
      next: () => {
        this.messageService.add({
          severity: 'success',
          summary: 'Wishlist',
          detail: `${this.product?.title} added to wishlist.`,
          life: 2000,
        });
      },
      error: (err) => {
        this.messageService.add({
          severity: 'error',
          summary: 'Error',
          detail: err.error?.message || 'Could not add to wishlist',
          life: 3000,
        });
      },
    });
  }

  get hasDiscount(): boolean {
    return false;
  }

  get allImages(): string[] {
    if (!this.product) return [];
    return [this.product.imageCover, ...(this.product.images || [])];
  }
}