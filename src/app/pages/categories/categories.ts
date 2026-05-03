import { Component, Input, inject, OnInit } from '@angular/core';
import { CarouselModule, OwlOptions } from 'ngx-owl-carousel-o';
import { CategoriesService } from '../../core/services/categories/categories-service';
import { ICategory } from '../../shared/interfaces/categories/icategory';

@Component({
  selector: 'app-categories',
  standalone: true,
  imports: [CarouselModule],
  templateUrl: './categories.html',
  styleUrl: './categories.scss',
})
export class Categories implements OnInit {
  private readonly categoriesService = inject(CategoriesService);

  @Input() categories: ICategory[] = [];
  @Input() isLoading: boolean | null = null;

  // Internal state for standalone mode
  internalCategories: ICategory[] = [];
  internalLoading = true;

  // Carousel configuration
  customOptions: OwlOptions = {
    loop: true,
    mouseDrag: true,
    touchDrag: true,
    pullDrag: true,
    dots: true,
    navSpeed: 700,
    navText: [
      '<i class="fas fa-chevron-left"></i>',
      '<i class="fas fa-chevron-right"></i>',
    ],
    responsive: {
      0: { items: 1 },
      480: { items: 2 },
      768: { items: 3 },
      1024: { items: 4 },
      1280: { items: 5 },
    },
    nav: true,
    autoplay: true,
    autoplayTimeout: 3000,
    autoplayHoverPause: true,
  };

  // Computed properties for template
  get displayCategories(): ICategory[] {
    // If parent provided categories via input, use them; otherwise use internal
    return this.categories.length > 0 ? this.categories : this.internalCategories;
  }

  get displayLoading(): boolean {
    // If parent explicitly controls loading via input, use that; else use internal
    return this.isLoading !== null ? this.isLoading : this.internalLoading;
  }

  ngOnInit(): void {
    // Only fetch internally if no categories were provided by parent
    if (this.categories.length === 0) {
      this.fetchCategories();
    } else {
      // Parent provided data, so we're not loading internally
      this.internalLoading = false;
    }
  }

  private fetchCategories(): void {
    this.internalLoading = true;
    this.categoriesService.getAllCategories().subscribe({
      next: (response) => {
        this.internalCategories = response.data;
        this.internalLoading = false;
      },
      error: (error) => {
        console.error('Error fetching categories:', error);
        this.internalLoading = false;
      },
    });
  }
}