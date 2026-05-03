import { Component, inject, OnInit, ChangeDetectorRef } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { WishlistService } from '../../core/services/wishlist/wishlist-service';
import { MessageService } from 'primeng/api';
import { ToastModule } from 'primeng/toast';

@Component({
  selector: 'app-wishlist',
  standalone: true,
  imports: [CurrencyPipe, RouterLink, ToastModule],
  providers: [MessageService],
  templateUrl: './wishlist.html',
  styleUrl: './wishlist.scss',
})
export class Wishlist implements OnInit {
  private wishlistService = inject(WishlistService);
  private messageService = inject(MessageService);
  private cdr = inject(ChangeDetectorRef);

  wishlistItems: any[] = [];
  isLoading = true;
  errorMessage: string | null = null;

  ngOnInit(): void {
    this.loadWishlist();
  }

  loadWishlist(): void {
    this.isLoading = true;
    this.errorMessage = null;
    this.cdr.markForCheck();

    this.wishlistService.getLoggedUserWishlist().subscribe({
      next: (res) => {
        console.log('Wishlist loaded:', res);
        this.wishlistItems = res.data || [];
        this.isLoading = false;
        this.cdr.markForCheck();
      },
      error: (err) => {
        console.error('Error loading wishlist:', err);
        this.errorMessage = 'Failed to load wishlist. Please try again.';
        this.isLoading = false;
        this.cdr.markForCheck();
        this.messageService.add({
          severity: 'error',
          summary: 'Error',
          detail: 'Could not load wishlist',
          life: 3000,
        });
      },
    });
  }

  removeFromWishlist(productId: string): void {
    if (!productId) {
      this.messageService.add({
        severity: 'error',
        summary: 'Error',
        detail: 'Invalid product ID.',
        life: 3000,
      });
      return;
    }

    this.wishlistService.removeProductFromWishlist(productId).subscribe({
      next: (res) => {
        console.log('Removed from wishlist:', res);
        // Re‑fetch the entire wishlist to get the updated full objects
        this.loadWishlist();
        this.messageService.add({
          severity: 'success',
          summary: 'Removed',
          detail: 'Item removed from wishlist',
          life: 2000,
        });
      },
      error: (err) => {
        console.error('Error removing item:', err);
        this.messageService.add({
          severity: 'error',
          summary: 'Error',
          detail: err.error?.message || 'Could not remove item',
          life: 3000,
        });
      },
    });
  }
}