import { Component, inject, OnInit, OnDestroy, ChangeDetectorRef } from '@angular/core';
import { ProductsService } from '../../core/services/products/products-service';
import { CategoriesService } from '../../core/services/categories/categories-service';
import { IProduct } from '../../shared/interfaces/products/iproduct';
import { ICategory } from '../../shared/interfaces/categories/icategory';
import { CardModule } from 'primeng/card';
import { ButtonModule } from 'primeng/button';
import { Categories } from '../categories/categories';
import { NavigationEnd, Router, RouterLink } from '@angular/router';
import { filter, Subscription, forkJoin, finalize } from 'rxjs';
import { CartService } from '../../core/services/cart/cart-service';
import { Products } from "../products/products";

@Component({
  selector: 'app-home',
  imports: [CardModule, ButtonModule, Categories, Products, RouterLink],
  templateUrl: './home.html',
  styleUrl: './home.scss',
})
export class Home implements OnInit, OnDestroy {
  products: IProduct[] = [];
  categories: ICategory[] = [];
  isLoading = true;
  errorMessage: string | null = null;

  private readonly productService = inject(ProductsService);
  private readonly categoryService = inject(CategoriesService);
  private readonly router = inject(Router);
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly cartService = inject(CartService);
  private navigationSubscription?: Subscription;

  ngOnInit(): void {
    this.loadData();

    this.navigationSubscription = this.router.events
      .pipe(filter(event => event instanceof NavigationEnd && this.router.url === '/home'))
      .subscribe(() => {
        this.loadData();
      });
  }

  loadData(): void {
    this.isLoading = true;
    this.errorMessage = null;
    this.cdr.markForCheck(); // Ensure UI updates immediately

    forkJoin({
      products: this.productService.getAllProducts(),
      categories: this.categoryService.getAllCategories()
    })
      .pipe(
        finalize(() => {
          // This runs after both requests complete (success or error)
          this.isLoading = false;
          this.cdr.markForCheck();
        })
      )
      .subscribe({
        next: (result) => {
          this.products = result.products.data;
          this.categories = result.categories.data;
          console.log('Data loaded successfully');
        },
        error: (err) => {
          console.error('Failed to load data:', err);
          this.errorMessage = 'Failed to load content. Please refresh the page.';
        }
      });
  }

  addProductToCart(id: string) {
    this.cartService.addProductToCart(id).subscribe({
      next: (res) => {
        console.log(res.data);

      },
      error: (err) => {
        console.log(err);
      }
    })

  }



  ngOnDestroy(): void {
    this.navigationSubscription?.unsubscribe();
  }
}