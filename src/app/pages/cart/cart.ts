import { Component, inject, OnInit, ChangeDetectorRef } from '@angular/core';
import { CartService } from '../../core/services/cart/cart-service';
import { CurrencyPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { ICart } from '../../shared/interfaces/cart/icart';

@Component({
  selector: 'app-cart',
  imports: [CurrencyPipe, RouterLink],
  templateUrl: './cart.html',
  styleUrl: './cart.scss',
})
export class Cart implements OnInit {

  private readonly _cartService = inject(CartService);
  private readonly _cdr = inject(ChangeDetectorRef);

  cartDetails: ICart = { products: [], totalCartPrice: 0 } as any;


  ngOnInit(): void {
    this.getCartData();
  }

  getCartData(): void {
    this._cartService.getLoggedUserCart().subscribe({
      next: (res) => {
        console.log(res.data);
        this.cartDetails = res.data;
        this._cdr.markForCheck();
      },
      error: (err) => {
        console.log(err);
      }
    });
  }

  removeItem(id: string): void {
    this._cartService.removeSpecificCartItem(id).subscribe({
      next: (res) => {
        console.log(res);
        this.cartDetails = res.data
        this._cdr.markForCheck();

      },
      error: (err) => {
        console.log(err);

      }
    })
  }

  updateCount(id: string, count: number): void {
    this._cartService.updateProductQuantity(id, count).subscribe({
      next: (res) => {
        console.log(res);
        this.cartDetails = res.data
        this._cdr.markForCheck();
      },
      error: (err) => {
        console.log(err);

      }
    })
  }
}